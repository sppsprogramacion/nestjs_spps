import { BadRequestException, forwardRef, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

import { UpdateExpedientesIngresoDto } from './dto/update-expedientes-ingreso.dto';
import { CreateExpedienteIngresoDto } from './dto/create-expedientes-ingreso.dto';
import { Usuario } from 'src/usuario/entities/usuario.entity';
import { ExpedientesIngreso } from './entities/expedientes-ingreso.entity';
import { IngresosInternoService } from 'src/ingresos-interno/ingresos-interno.service';
import { IngresoInterno } from 'src/ingresos-interno/entities/ingresos-interno.entity';
import { Causa } from 'src/causas/entities/causa.entity';

@Injectable()
export class ExpedientesIngresoService {

  constructor(
    private dataSource: DataSource,

    @InjectRepository(ExpedientesIngreso)
    private readonly expedienteIngresoRepository: Repository<ExpedientesIngreso>,
    @Inject(forwardRef(() => IngresosInternoService))
    private readonly ingresoInternoService: IngresosInternoService
  ){}


  //NUEVO
  async create(data: CreateExpedienteIngresoDto, usuario: Usuario): Promise<ExpedientesIngreso> {
    
    let fecha_actual: any = new Date().toISOString().split('T')[0];               
    
    //cargar datos por defecto
    data.fecha_carga = fecha_actual;
    data.usuario_id = usuario.id_usuario;
    data.organismo_carga_id = usuario.organismo_id;

    //controlar ingreso del nterno
    const ingresoInterno = await this.ingresoInternoService.findOne(data.ingreso_interno_id); 
    if (!ingresoInterno) throw new NotFoundException("El interno no tiene un ingreso actual en una dependencia.");
    if (ingresoInterno.eliminado) throw new NotFoundException("El ingreso del interno no es válido o no existe.");
    if (ingresoInterno.esta_liberado) throw new NotFoundException("El interno se encuentra liberado en este ingreso.");

    if(ingresoInterno.organismo_alojamiento_id != usuario.organismo_id) 
      throw new NotFoundException("El interno no se encuentra alojado en la unidad del usuario");
    
    try{
      return await this.dataSource.transaction(async manager => {
        
          const expedienteManagerRepository = manager.getRepository(ExpedientesIngreso);
  
  
          // -----------------------------------
          // GUARDAR EXPEDIENTE
          // -----------------------------------
          const nuevoExpediente = expedienteManagerRepository.create(data);
  
          const expedienteGuardado = await expedienteManagerRepository.save(nuevoExpediente); 

          // -----------------------------------
          // RESPUESTA
          // -----------------------------------
          return expedienteGuardado;

      });
    } catch (error) {

      this.handleDBErrors(error);
      throw error;

    }
  }
  //FIN NUEVO........................................

  //BUSCAR  X INGRESO
  async findXIngreso(id_ingreso_x: number) { 
    const expedientes = await this.expedienteIngresoRepository.find(
      {        
        where: [
          {
            ingreso_interno_id: id_ingreso_x,
          }
        ],
        order:{
          id_expediente_ingreso: "ASC"
        }
      }
    );

    return expedientes;   
  }
  //fin BUSCAR POR INGRESO................................................

  //BUSCAR  XID
  async findOne(id: number) {

    const respuesta = await this.expedienteIngresoRepository.findOneBy({id_expediente_ingreso: id});
    if (!respuesta) throw new NotFoundException("El elemento solicitado no existe.");
    return respuesta;
  }
  //FIN BUSCAR  XID..................................................................

  //aGREGAR CAUSA
  async agregarCausa(idExpediente: number, idCausa: number , usuario: Usuario) {
    
    return await this.dataSource.transaction(
        async manager => {

            const causaManagerRepository = manager.getRepository(Causa);
            const expedienteManagerRepository = manager.getRepository(ExpedientesIngreso);
            
            // ----------------------------------
            // BUSCAR INTERNO
            // ----------------------------------

            const dataExpediente = await expedienteManagerRepository.findOne({
                where: {
                    id_expediente_ingreso: idExpediente
                }
            });

            if (!dataExpediente) throw new NotFoundException("El interno no tiene un ingreso en el S.P.P.S.");
    
            //verificar si el organismo del ingreso corresponde al organismo del usuario
            if(dataExpediente.ingreso_interno.organismo_alojamiento_id != usuario.organismo_id) 
              throw new NotFoundException("No tiene acceso a modificar este interno. No coincide el organismo al que pertece el usuario con el organismo de alojamiento.");
            
            
            // ----------------------------------
            // MODIFICACION DATOS DE LA CAUSA
            // ----------------------------------
            
            let datosModificados = "";


            // if(motivo_modificacion == "ACTUALIZACION DATOS PERSONALES"){
              
            //   //obtener datos actuales  y armar la data actual para comparar
            //   let dataActualComparar = new UpdateInternoDatosPersonalesDto;
            //   dataActualComparar.dni = dataInterno.dni;
            //   dataActualComparar.apellido = dataInterno.apellido;
            //   dataActualComparar.nombre = dataInterno.nombre;
            //   dataActualComparar.alias = dataInterno.alias;

            //   //obtener datos nuevo  y armar la data actual para comparar
            //   let dataNueva = new UpdateInternoDatosPersonalesDto;
            //   dataNueva.dni = updateDto.dni;
            //   dataNueva.apellido = updateDto.apellido;
            //   dataNueva.nombre = updateDto.nombre;
            //   dataNueva.alias = updateDto.alias;
                            
            //   //comparar la data enviada en la request con la data actual almacendada en bd
            //   datosModificados = this.getReadableDifferences(dataActualComparar, dataNueva);
              
            // }

            //cuando no hay campos modificados
            if(datosModificados == "") throw new NotFoundException("Los datos enviados para actualizar el registro son los mismos que los almacenados actualmente.");
                
            //const internoActualizado = await causaManagerRepository.update(id_interno,updateDto);
            const causaActualizada = await causaManagerRepository.update(
                { id_causa: idCausa },
                { expediente_ejecucion_id : idExpediente }
            );

            // ----------------------------------
            // REGISTRAR CAMBIO
            // ----------------------------------
            // let dataBitacora: CreateBitacoraInternoDto = new CreateBitacoraInternoDto;
            // let fecha_actual: any = new Date().toISOString().split('T')[0];       

      
            // const cambio = bitacoraInternoManagerRepository.create({
            //     interno_id: id_interno,
            //     motivo: motivo_modificacion,
            //     fecha_cambio:  fecha_actual,
            //     organismo_id: usuario.organismo_id,
            //     usuario_id: usuario.id_usuario,
            //     datos_modificados: datosModificados
            // });

            // await bitacoraInternoManagerRepository.save(cambio);


            return causaActualizada;
        }
    );

  }
  //FIN AGREGAR CAUSA
  //----------------------------------------------------------------------

  //aGREGAR CAUSA
  async quitarCausa(idExpediente: number, idCausa: number , usuario: Usuario) {
    return await this.dataSource.transaction(
        async manager => {

            const causaManagerRepository = manager.getRepository(Causa);
            const expedienteManagerRepository = manager.getRepository(ExpedientesIngreso);
            //const bitacoraInternoManagerRepository = manager.getRepository(BitacoraInterno);


            // ----------------------------------
            // BUSCAR EXPEDIENTE
            // ----------------------------------

            const dataExpediente = await expedienteManagerRepository.findOne({
                where: {
                    id_expediente_ingreso: idExpediente
                }
            });

            if (!dataExpediente) throw new NotFoundException("El expediente consultado no existe");
    
            //verificar si el organismo del ingreso corresponde al organismo del usuario
            if(dataExpediente.ingreso_interno.organismo_alojamiento_id != usuario.organismo_id) 
              throw new NotFoundException("No tiene acceso a modificar este interno. No coincide el organismo al que pertece el usuario con el organismo de alojamiento.");
            
            // ----------------------------------
            // BUSCAR CAUSA
            // ----------------------------------

            const dataCausa = await causaManagerRepository.findOne({
                where: {
                    id_causa: idCausa
                }
            });

            if (!dataCausa) throw new NotFoundException("El interno no tiene un ingreso en el S.P.P.S.");
    
            //verificar si el organismo del ingreso corresponde al organismo del usuario
            if(dataExpediente.ingreso_interno.organismo_alojamiento_id != usuario.organismo_id) 
              throw new NotFoundException("No tiene acceso a modificar este interno. No coincide el organismo al que pertece el usuario con el organismo de alojamiento.");
            

            // ----------------------------------
            // MODIFICACION DATOS DE LA CAUSA
            // ----------------------------------
            
            let datosModificados = "";


            // if(motivo_modificacion == "ACTUALIZACION DATOS PERSONALES"){
              
            //   //obtener datos actuales  y armar la data actual para comparar
            //   let dataActualComparar = new UpdateInternoDatosPersonalesDto;
            //   dataActualComparar.dni = dataInterno.dni;
            //   dataActualComparar.apellido = dataInterno.apellido;
            //   dataActualComparar.nombre = dataInterno.nombre;
            //   dataActualComparar.alias = dataInterno.alias;

            //   //obtener datos nuevo  y armar la data actual para comparar
            //   let dataNueva = new UpdateInternoDatosPersonalesDto;
            //   dataNueva.dni = updateDto.dni;
            //   dataNueva.apellido = updateDto.apellido;
            //   dataNueva.nombre = updateDto.nombre;
            //   dataNueva.alias = updateDto.alias;
                            
            //   //comparar la data enviada en la request con la data actual almacendada en bd
            //   datosModificados = this.getReadableDifferences(dataActualComparar, dataNueva);
              
            // }

            //cuando no hay campos modificados
            if(datosModificados == "") throw new NotFoundException("Los datos enviados para actualizar el registro son los mismos que los almacenados actualmente.");
                
            //const internoActualizado = await causaManagerRepository.update(id_interno,updateDto);
            const causaActualizada = await causaManagerRepository.update(
                { id_causa: idCausa },
                { expediente_ejecucion_id : null }
            );

            // ----------------------------------
            // REGISTRAR CAMBIO
            // ----------------------------------
            // let dataBitacora: CreateBitacoraInternoDto = new CreateBitacoraInternoDto;
            // let fecha_actual: any = new Date().toISOString().split('T')[0];       

      
            // const cambio = bitacoraInternoManagerRepository.create({
            //     interno_id: id_interno,
            //     motivo: motivo_modificacion,
            //     fecha_cambio:  fecha_actual,
            //     organismo_id: usuario.organismo_id,
            //     usuario_id: usuario.id_usuario,
            //     datos_modificados: datosModificados
            // });

            // await bitacoraInternoManagerRepository.save(cambio);


            return causaActualizada;
        }
    );

  }
  //FIN AGREGAR CAUSA
  //----------------------------------------------------------------------


  update(id: number, updateExpedientesIngresoDto: UpdateExpedientesIngresoDto) {
    return `This action updates a #${id} expedientesIngreso`;
  }

  remove(id: number) {
    return `This action removes a #${id} expedientesIngreso`;
  }

  //MANEJO DE ERRORES
  private handleDBErrors(error: any): never {
    if(error.code === "ER_DUP_ENTRY"){
      throw new BadRequestException (error.sqlMessage);
    }
    
    if(error.status == 404) throw new NotFoundException(error.response);
  
    throw new InternalServerErrorException (error.message);
  }
  //FIN MANEJO DE ERRORES........................................
}
