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
            const ingresoInternonternoManagerRepository = manager.getRepository(IngresoInterno);
            //const bitacoraInternoManagerRepository = manager.getRepository(BitacoraInterno);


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
            // MODIFICACION DATOS INTERNO
            // ----------------------------------
            const dataInterno = await internoManagerRepository.findOne({
                where: {
                    id_interno: id_interno
                }
            });

            let datosModificados = "";


            if(motivo_modificacion == "ACTUALIZACION DATOS PERSONALES"){
              
              //obtener datos actuales  y armar la data actual para comparar
              let dataActualComparar = new UpdateInternoDatosPersonalesDto;
              dataActualComparar.dni = dataInterno.dni;
              dataActualComparar.apellido = dataInterno.apellido;
              dataActualComparar.nombre = dataInterno.nombre;
              dataActualComparar.alias = dataInterno.alias;

              //obtener datos nuevo  y armar la data actual para comparar
              let dataNueva = new UpdateInternoDatosPersonalesDto;
              dataNueva.dni = updateDto.dni;
              dataNueva.apellido = updateDto.apellido;
              dataNueva.nombre = updateDto.nombre;
              dataNueva.alias = updateDto.alias;
                            
              //comparar la data enviada en la request con la data actual almacendada en bd
              datosModificados = this.getReadableDifferences(dataActualComparar, dataNueva);
              
            }

            if(motivo_modificacion == "ACTUALIZACION CARACTERISTICAS PERSONALES"){
              
              //obtener datos actuales  y armar la data actual para comparar
              let dataActualComparar = new UpdateInternoCaracteristicasPersonalesDto;
              dataActualComparar.sexo_id = dataInterno.sexo_id;
              dataActualComparar.talla = dataInterno.talla;
              dataActualComparar.ojos_color_id = dataInterno.ojos_color_id;
              dataActualComparar.ojos_tamanio_id = dataInterno.ojos_tamanio_id;
              dataActualComparar.nariz_tamanio_id = dataInterno.nariz_tamanio_id;
              dataActualComparar.nariz_forma_id = dataInterno.nariz_forma_id;
              dataActualComparar.pelo_tipo_id = dataInterno.pelo_tipo_id;
              dataActualComparar.pelo_color_id = dataInterno.pelo_color_id;
              dataActualComparar.piel_id = dataInterno.piel_id;
              dataActualComparar.marcas_corporales = dataInterno.marcas_corporales;


              //obtener datos nuevo  y armar la data actual para comparar
              let dataNueva = new UpdateInternoCaracteristicasPersonalesDto;
              dataNueva.sexo_id = updateDto.sexo_id;
              dataNueva.talla = updateDto.talla;
              dataNueva.ojos_color_id = updateDto.ojos_color_id;
              dataNueva.ojos_tamanio_id = updateDto.ojos_tamanio_id;
              dataNueva.nariz_tamanio_id = updateDto.nariz_tamanio_id;
              dataNueva.nariz_forma_id = updateDto.nariz_forma_id;
              dataNueva.pelo_tipo_id = updateDto.pelo_tipo_id;
              dataNueva.pelo_color_id = updateDto.pelo_color_id;
              dataNueva.piel_id = updateDto.piel_id;
              dataNueva.marcas_corporales = updateDto.marcas_corporales;
                            
              //comparar la data enviada en la request con la data actual almacendada en bd
              datosModificados = this.getReadableDifferences(dataActualComparar, dataNueva);

            }

            if(motivo_modificacion == "ACTUALIZACION DATOS FILIATORIOS"){
              //obtener datos actuales  y armar la data actual para comparar
              let dataActualComparar = new UpdateInternoDatosFiliatoriosDto;
              dataActualComparar.nacionalidad_id = dataInterno.nacionalidad_id;
              dataActualComparar.provincia_nacimiento_id = dataInterno.provincia_nacimiento_id;
              dataActualComparar.departamento_nacimiento_id = dataInterno.departamento_nacimiento_id;
              dataActualComparar.ciudad = dataInterno.ciudad;
              dataActualComparar.fecha_nacimiento = dataInterno.fecha_nacimiento;
              dataActualComparar.estado_civil_id = dataInterno.estado_civil_id;
              dataActualComparar.nivel_educacion_id = dataInterno.nivel_educacion_id;
              dataActualComparar.religion_id = dataInterno.religion_id;
              dataActualComparar.ocupacion_id = dataInterno.ocupacion_id;
              dataActualComparar.profesion = dataInterno.profesion;
              dataActualComparar.padre = dataInterno.padre;
              dataActualComparar.madre = dataInterno.madre;
              dataActualComparar.parientes = dataInterno.parientes;


              //obtener datos nuevo  y armar la data actual para comparar
              let dataNueva = new UpdateInternoDatosFiliatoriosDto;
              dataNueva.nacionalidad_id = updateDto.nacionalidad_id;
              dataNueva.provincia_nacimiento_id = updateDto.provincia_nacimiento_id;
              dataNueva.departamento_nacimiento_id = updateDto.departamento_nacimiento_id;
              dataNueva.ciudad = updateDto.ciudad;
              dataNueva.fecha_nacimiento = updateDto.fecha_nacimiento;
              dataNueva.estado_civil_id = updateDto.estado_civil_id;
              dataNueva.nivel_educacion_id = updateDto.nivel_educacion_id;
              dataNueva.religion_id = updateDto.religion_id;
              dataNueva.ocupacion_id = updateDto.ocupacion_id;
              dataNueva.profesion = updateDto.profesion;
              dataNueva.padre = updateDto.padre;
              dataNueva.madre = updateDto.madre;
              dataNueva.parientes = updateDto.parientes;
                            
              //comparar la data enviada en la request con la data actual almacendada en bd
              datosModificados = this.getReadableDifferences(dataActualComparar, dataNueva);
            }

            if(motivo_modificacion?.includes("NUEVA FOTO")){
              
              const tipo_foto = motivo_modificacion.replace("NUEVA FOTO", "").trim();
                                          
              //comparar la data enviada en la request con la data actual almacendada en bd
              datosModificados = "Se agrego una foto: " + tipo_foto;
              
            }

            if(motivo_modificacion?.includes("QUITAR FOTO")){
              
              const tipo_foto = motivo_modificacion.replace("QUITAR FOTO", "").trim();
                                          
              //comparar la data enviada en la request con la data actual almacendada en bd
              datosModificados = "Se quitó una foto: " + tipo_foto;
              
            }

            //cuando no hay campos modificados
            if(datosModificados == "") throw new NotFoundException("Los datos enviados para actualizar el registro son los mismos que los almacenados actualmente.");
                
            

            const internoActualizado = await this.internoRepository.update(id_interno,updateDto);


            // ----------------------------------
            // REGISTRAR CAMBIO
            // ----------------------------------
            let dataBitacora: CreateBitacoraInternoDto = new CreateBitacoraInternoDto;
            let fecha_actual: any = new Date().toISOString().split('T')[0];       

      
            const cambio = bitacoraInternoManagerRepository.create({
                interno_id: id_interno,
                motivo: motivo_modificacion,
                fecha_cambio:  fecha_actual,
                organismo_id: usuario.organismo_id,
                usuario_id: usuario.id_usuario,
                datos_modificados: datosModificados
            });

            await bitacoraInternoManagerRepository.save(cambio);


            return internoActualizado;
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
