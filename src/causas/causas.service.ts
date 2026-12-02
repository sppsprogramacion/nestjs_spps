import { BadRequestException, ConflictException, forwardRef, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateCausaDto } from './dto/create-causa.dto';
import { UpdateCausaDto } from './dto/update-causa.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Causa } from './entities/causa.entity';
import { DataSource, Repository } from 'typeorm';
import { Usuario } from 'src/usuario/entities/usuario.entity';
import { IngresosInternoService } from 'src/ingresos-interno/ingresos-interno.service';
import { UpdateEstablecerCondenaDto } from './dto/update-establecer-condena.dto';
import { UpdateQuitarCondenaDto } from './dto/update-quitar-condena.dto';

@Injectable()
export class CausasService {

  constructor(
    private dataSource: DataSource,
    
    @InjectRepository(Causa)
    private readonly causaRepository: Repository<Causa>,
    @Inject(forwardRef(() => IngresosInternoService))
    private readonly ingresoInternoService: IngresosInternoService
  ){}

  //NUEVO
  async create(data: CreateCausaDto, usuario: Usuario): Promise<Causa> {
    
    if(data.juzgado_id == "0SINESP") throw new ConflictException("Debe seleccionar un juzgado.");

    let fecha_actual: any = new Date().toISOString().split('T')[0];               
    
    //cargar datos por defecto
    data.fecha_carga = fecha_actual;
    data.usuario_carga_id = usuario.id_usuario;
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
        
          const causaManagerRepository = manager.getRepository(Causa);
  
                        
          // -----------------------------------
          // ESTABLECER LAS OTRAS CAUSAS COMO NO PRINCIPALES
          // -----------------------------------
          if(data.es_principal ){

            const resultado = await causaManagerRepository.update(
                { ingreso_interno_id: data.ingreso_interno_id },
                { es_principal: false }
            );
              
            // if (resultado.affected !== 1) {
            //   throw new NotFoundException("No se puede continuar con la creacion de la causa. No se pudo cambiar el estado principal de causas anteriores");
            // }

          }
            
  
          // -----------------------------------
          // GUARDAR CAUSA
          // -----------------------------------
          const nuevaCausa = causaManagerRepository.create(data);
  
          const causaGuardada = await causaManagerRepository.save(nuevaCausa); 

          // -----------------------------------
          // RESPUESTA
          // -----------------------------------
          return causaGuardada;

      });
    } catch (error) {

      this.handleDBErrors(error);
      throw error;

    }

    
  }
  //FIN NUEVO........................................

  //BUSCAR TODOS
  async findAll() {
    return await this.causaRepository.find(
      {
          order:{
              id_causa: "ASC"
          }
      }
    );
  }
  //FIN BUSCAR TODOS...........................................

  //BUSCAR  X INGRESO
  async findXIngreso(id_ingreso_x: number) { 
    const causas = await this.causaRepository.find(
      {        
        where: [
          {
            ingreso_interno_id: id_ingreso_x,
            eliminado: false
          }
        ],
        order:{
          id_causa: "ASC"
        }
      }
    );

    return causas;   
  }
  //fin BUSCAR POR INGRESO................................................

  //BUSCAR  XID
  async findOneControl(id: number) {

    return await this.causaRepository
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.ingreso_interno', 'ingreso')
      .leftJoinAndSelect('c.estado_procesal', 'ep')
      .where('c.id_causa = :id', { id: id })
      .andWhere('c.eliminado = false')
      .orderBy('c.id_causa', 'ASC')
      .getOne();
  }
  //FIN BUSCAR  XID..................................................................

  //BUSCAR  XID
  async findOne(id: number) {

    const respuesta = await this.causaRepository.findOneBy({id_causa: id});
    if (!respuesta) throw new NotFoundException("El elemento solicitado no existe.");
    return respuesta;
  }
  //FIN BUSCAR  XID..................................................................

  //ESTABLECER CONDENA
  async establecerCondena(idCausa: number, dataUpdate: UpdateEstablecerCondenaDto, usuario: Usuario) {
            
    try{
      //buscar causa antes de modificar los datos 
      let dataCausaActual = await this.findOneControl(idCausa);

      //verificar si el organismo de alojamiento corresponde al organismo del usuario
      if(dataCausaActual.ingreso_interno.organismo_alojamiento_id != usuario.organismo_id) 
        throw new NotFoundException("No tiene acceso a modificar la causa. Solo lo puede hacer el organismo donde esta alojado el interno.");
      
      //verificar si la causa esta eliminado, solo se modifican causas vigentes
      if(dataCausaActual.eliminado) 
        throw new NotFoundException("No se puede modificar una causa eliminada.");

      //verificar si la causa esta vigente, solo se modifican prohibiciones vigentes
      if(!dataCausaActual.vigente) 
        throw new NotFoundException("No se puede modificar una causa que no este vigente");
      
      //actualiza datos del traslado
      let fecha_actual: any = new Date().toISOString().split('T')[0];    
      let hora_actual: string = new Date().toTimeString().split(' ')[0]; // HH:MM:SS

      dataUpdate.tiene_computo = true;
      dataUpdate.estado_procesal_id = "P";
      const respuesta = await this.causaRepository.update(idCausa, dataUpdate);
            
      return respuesta;
    }
    catch(error){
      
      this.handleDBErrors(error); 
    }   
  }  
  //FIN ESTABLECER CONDENA..............................................................

  //ESTABLECER CONDENA
  async quitarCondena(idCausa: number, dataUpdate: UpdateQuitarCondenaDto, usuario: Usuario) {
            
    try{
      //buscar causa antes de modificar los datos 
      let dataCausaActual = await this.findOneControl(idCausa);

      //verificar si el organismo de alojamiento corresponde al organismo del usuario
      if(dataCausaActual.ingreso_interno.organismo_alojamiento_id != usuario.organismo_id) 
        throw new NotFoundException("No tiene acceso a modificar la causa. Solo lo puede hacer el organismo donde esta alojado el interno.");
      
      //verificar si la causa esta eliminado, solo se modifican causas vigentes
      if(dataCausaActual.eliminado) 
        throw new NotFoundException("No se puede modificar una causa eliminada.");

      //verificar si la causa esta vigente, solo se modifican prohibiciones vigentes
      if(!dataCausaActual.vigente) 
        throw new NotFoundException("No se puede modificar una causa que no este vigente");

      //verificar si la prohibicion esta vigente, solo se modifican prohibiciones vigentes
      if(!dataCausaActual.tiene_computo) 
        throw new NotFoundException("No se puede quitar los datos de condena porque la causa no tiene computo y datos de condena cargados");
      
      //actualiza datos del traslado
      let fecha_actual: any = new Date().toISOString().split('T')[0];    
      let hora_actual: string = new Date().toTimeString().split(' ')[0]; // HH:MM:SS
      
      dataUpdate.estado_procesal_id = dataUpdate.estado_procesal_id;
      dataUpdate.tiene_computo = false;
      dataUpdate.fecha_condena = null;
      dataUpdate.tribunal_condena_id = "0SINESP";
      dataUpdate.fecha_cumple_pena = null;
      dataUpdate.detencion_anterior_anios = 0;
      dataUpdate.detencion_anterior_meses = 0;
      dataUpdate.detencion_anterior_dias = 0;
      dataUpdate.pena_meses = 0;
      dataUpdate.pena_dias = 0;
      dataUpdate.pena_anios = 0;
      dataUpdate.pena_meses = 0;
      dataUpdate.pena_dias = 0;

      const respuesta = await this.causaRepository.update(idCausa, dataUpdate);
            
      return respuesta;
    }
    catch(error){
      
      this.handleDBErrors(error); 
    }   
  }  
  //FIN ESTABLECER CONDENA..............................................................

  async update(id: number, dataUpdate: UpdateCausaDto, usuario:Usuario) {
      
      
      try{
        
        return await this.dataSource.transaction(async manager => {
        
          const causaManagerRepository = manager.getRepository(Causa);
          
          //buscar causa antes de modificar
          let dataCausa =  await this.causaRepository
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.ingreso_interno', 'ingreso')
            .leftJoinAndSelect('c.estado_procesal', 'ep')
            .where('c.id_causa = :id', { id: id })
            .andWhere('c.eliminado = false')
            .orderBy('c.id_causa', 'ASC')
            .getOne();
          

          //verificar si el organismo de alojamiento corresponde al organismo del usuario
          if(dataCausa.ingreso_interno.organismo_alojamiento_id != usuario.organismo_id) 
            throw new NotFoundException("No tiene acceso a modificar la causa. Solo lo puede hacer el organismo donde esta alojado el interno..");
          
          //verificar si la causa esta eliminado, solo se modifican causas vigentes
          if(dataCausa.eliminado) 
            throw new NotFoundException("No se puede modificar una causa eliminada.");
    
          //verificar si la prohibicion esta vigente, solo se modifican prohibiciones vigentes
          if(!dataCausa.vigente) 
            throw new NotFoundException("No se puede modificar una causa que no este vigente");
                        
          // -----------------------------------
          // ESTABLECER LAS OTRAS CAUSAS COMO NO PRINCIPALES
          // -----------------------------------
          if(dataUpdate.es_principal == true && dataCausa.es_principal == false){

            const resultado = await causaManagerRepository.update(
                { ingreso_interno_id: dataUpdate.ingreso_interno_id },
                { es_principal: false }
            );
              
            // if (resultado.affected !== 1) {
            //   throw new NotFoundException("No se puede continuar con la creacion de la causa. No se pudo cambiar el estado principal de causas anteriores");
            //}
          }
              
          // -----------------------------------
          // GUARDAR MODIFICACION DE LA CAUSA
          // -----------------------------------
          const resultadoModificacionCausa = await causaManagerRepository.update(id, dataUpdate);

          // -----------------------------------
          // RESPUESTA
          // -----------------------------------
          return resultadoModificacionCausa;

        });
        
      }
      catch(error){
        
        this.handleDBErrors(error); 
      }   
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
