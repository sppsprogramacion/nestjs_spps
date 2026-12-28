import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateExpedienteEjecucionDto } from './dto/create-expedientes-ejecucion.dto';
import { UpdateExpedientesEjecucionDto } from './dto/update-expedientes-ejecucion.dto';
import { DataSource, Repository } from 'typeorm';
import { ExpedientesEjecucion } from './entities/expedientes-ejecucion.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuario } from 'src/usuario/entities/usuario.entity';
import { IngresoInterno } from 'src/ingresos-interno/entities/ingresos-interno.entity';
import { Causa } from 'src/causas/entities/causa.entity';

@Injectable()
export class ExpedientesEjecucionService {

  
  constructor(
    private dataSource: DataSource,

    @InjectRepository(ExpedientesEjecucion)
    private readonly expedienteEjecucionRepository: Repository<ExpedientesEjecucion>

  ){}
  

  //NUEVO
  async create(data: CreateExpedienteEjecucionDto, usuario: Usuario): Promise<ExpedientesEjecucion> {
    
    let fecha_actual: any = new Date().toISOString().split('T')[0];               
    
    //cargar datos por defecto
    data.fecha_carga = fecha_actual;
    data.usuario_carga_id = usuario.id_usuario;
    data.organismo_carga_id = usuario.organismo_id;

    try{
      return await this.dataSource.transaction(async manager => {
        
          const causasManagerRepository = manager.getRepository(Causa);
          const expedienteManagerRepository = manager.getRepository(ExpedientesEjecucion);
          const ingresoInternoManagerRepository = manager.getRepository(IngresoInterno);
  

          // -----------------------------------
          // CONTROLAR INGRESO DEL INERNO
          // -----------------------------------
          const ingresoInterno = await ingresoInternoManagerRepository.findOneBy({id_ingreso_interno: data.ingreso_interno_id}); 
          if (!ingresoInterno) throw new NotFoundException("El interno no tiene un ingreso actual en una dependencia.");
          if (ingresoInterno.eliminado) throw new NotFoundException("El ingreso del interno no es válido o no existe.");
          if (ingresoInterno.esta_liberado) throw new NotFoundException("El interno se encuentra liberado en este ingreso.");
      
          if(ingresoInterno.organismo_alojamiento_id != usuario.organismo_id) 
            throw new NotFoundException("El interno no se encuentra alojado en la unidad del usuario");
    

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
  async findXIngreso(idIngreso: number) { 
    const expedientes = await this.expedienteEjecucionRepository.find(
      {        
        where: [
          {
            ingreso_interno_id: idIngreso,
          }
        ],
        order:{
          id_expediente_ejecucion: "ASC"
        }
      }
    );

    return expedientes;   
  }
  //fin BUSCAR POR INGRESO................................................

  //LISTA CAUSAS  X EXPEDIENTE
  async listaCausasXExpediente(idExpediente: number) { 
    try{
      return await this.dataSource.transaction(
          async manager => {
  
              const causaManagerRepository = manager.getRepository(Causa);
              const expedienteManagerRepository = manager.getRepository(ExpedientesEjecucion);
              const ingresoInternoManagerRepository = manager.getRepository(IngresoInterno);
    
              
              // ----------------------------------
              // BUSCAR EXPEDIENTE
              // ----------------------------------
  
              const dataExpediente = await expedienteManagerRepository.findOne({
                
                where: {
                      id_expediente_ejecucion: idExpediente
                  }
              });
  
              if (!dataExpediente) throw new NotFoundException("El expediente consultado no existe.");
              
              // -----------------------------------
              // CONTROLAR INGRESO DEL INERNO
              // -----------------------------------
              const ingresoInterno = await ingresoInternoManagerRepository.findOneBy({id_ingreso_interno: dataExpediente.ingreso_interno_id}); 
              if (!ingresoInterno) throw new NotFoundException("El interno no tiene un ingreso actual en una dependencia.");
              if (ingresoInterno.eliminado) throw new NotFoundException("El ingreso del interno no es válido o no existe.");
              if (ingresoInterno.esta_liberado) throw new NotFoundException("El interno se encuentra liberado en este ingreso.");
          
              if(ingresoInterno.organismo_alojamiento_id != usuario.organismo_id) 
                throw new NotFoundException("El interno no se encuentra alojado en la unidad del usuario");
      
              // ----------------------------------
              // BUSCAR CAUSA
              // ----------------------------------
              const dataCausa = await causaManagerRepository.findOne({
                  where: {
                      id_causa: idCausa
                  }
              });
  
              if (!dataCausa) throw new NotFoundException("La causa solicitada no existe.");
  
              
              // ----------------------------------
              // MODIFICACION DATOS DE LA CAUSA
              // ----------------------------------    
              const causaActualizada = await causaManagerRepository.update(
                  { id_causa: idCausa },
                  { expediente_ejecucion_id : idExpediente }
              );
  
              // ----------------------------------
              // REGISTRAR CAMBIO
              // ----------------------------------
              
              let dataObs = dataExpediente.obs_historial_causa + " // AGREGAR CAUSA: ID_CAUSA: " + idCausa + " fecha: " + fecha_actual;
              
              const expedienteActualizado = await expedienteManagerRepository.update(
                  { id_expediente_ejecucion: idExpediente },
                  { obs_historial_causa : dataObs }
              );
  
              return causaActualizada;
          }
      );
    } catch (error) {

      this.handleDBErrors(error);
      

    }
  }
  //finLISTA CAUSAS  X EXPEDIENTE................................................

  //BUSCAR  XID
  async findOne(id: number) {

    const respuesta = await this.expedienteEjecucionRepository.findOneBy({id_expediente_ejecucion: id});
    if (!respuesta) throw new NotFoundException("El elemento solicitado no existe.");
    return respuesta;
  }
  //FIN BUSCAR  XID..................................................................

  //aGREGAR CAUSA
  async agregarCausa(idExpediente: number, idCausa: number , usuario: Usuario) {
    let fecha_actual: any = new Date().toISOString().split('T')[0];  

    try{
      return await this.dataSource.transaction(
          async manager => {
  
              const causaManagerRepository = manager.getRepository(Causa);
              const expedienteManagerRepository = manager.getRepository(ExpedientesEjecucion);
              const ingresoInternoManagerRepository = manager.getRepository(IngresoInterno);
    
              
              // ----------------------------------
              // BUSCAR EXPEDIENTE
              // ----------------------------------
  
              const dataExpediente = await expedienteManagerRepository.findOne({
                
                where: {
                      id_expediente_ejecucion: idExpediente
                  }
              });
  
              if (!dataExpediente) throw new NotFoundException("El expediente consultado no existe.");
              
              // -----------------------------------
              // CONTROLAR INGRESO DEL INERNO
              // -----------------------------------
              const ingresoInterno = await ingresoInternoManagerRepository.findOneBy({id_ingreso_interno: dataExpediente.ingreso_interno_id}); 
              if (!ingresoInterno) throw new NotFoundException("El interno no tiene un ingreso actual en una dependencia.");
              if (ingresoInterno.eliminado) throw new NotFoundException("El ingreso del interno no es válido o no existe.");
              if (ingresoInterno.esta_liberado) throw new NotFoundException("El interno se encuentra liberado en este ingreso.");
          
              if(ingresoInterno.organismo_alojamiento_id != usuario.organismo_id) 
                throw new NotFoundException("El interno no se encuentra alojado en la unidad del usuario");
      
              // ----------------------------------
              // BUSCAR CAUSA
              // ----------------------------------
              const dataCausa = await causaManagerRepository.findOne({
                  where: {
                      id_causa: idCausa
                  }
              });
  
              if (!dataCausa) throw new NotFoundException("La causa solicitada no existe.");
  
              
              // ----------------------------------
              // MODIFICACION DATOS DE LA CAUSA
              // ----------------------------------    
              const causaActualizada = await causaManagerRepository.update(
                  { id_causa: idCausa },
                  { expediente_ejecucion_id : idExpediente }
              );
  
              // ----------------------------------
              // REGISTRAR CAMBIO
              // ----------------------------------
              
              let dataObs = dataExpediente.obs_historial_causa + " // AGREGAR CAUSA: ID_CAUSA: " + idCausa + " fecha: " + fecha_actual;
              
              const expedienteActualizado = await expedienteManagerRepository.update(
                  { id_expediente_ejecucion: idExpediente },
                  { obs_historial_causa : dataObs }
              );
  
              return causaActualizada;
          }
      );
    } catch (error) {

      this.handleDBErrors(error);
      

    }

  }
  //FIN AGREGAR CAUSA
  //----------------------------------------------------------------------

  //QUITAR CAUSA
  async quitarCausa(idExpediente: number, idCausa: number , usuario: Usuario) {
    let fecha_actual: any = new Date().toISOString().split('T')[0];  

    try{
      return await this.dataSource.transaction(
          async manager => {
  
              const causaManagerRepository = manager.getRepository(Causa);
              const expedienteManagerRepository = manager.getRepository(ExpedientesEjecucion);
              const ingresoInternoManagerRepository = manager.getRepository(IngresoInterno);
  
  
              // ----------------------------------
              // BUSCAR EXPEDIENTE
              // ----------------------------------
  
              const dataExpediente = await expedienteManagerRepository.findOne({
                  where: {
                      id_expediente_ejecucion: idExpediente
                  }
              });
  
              if (!dataExpediente) throw new NotFoundException("El expediente consultado no existe");
      
             // -----------------------------------
              // CONTROLAR INGRESO DEL INERNO
              // -----------------------------------
              const ingresoInterno = await ingresoInternoManagerRepository.findOneBy({id_ingreso_interno: dataExpediente.ingreso_interno_id}); 
              if (!ingresoInterno) throw new NotFoundException("El interno no tiene un ingreso actual en una dependencia.");
              if (ingresoInterno.eliminado) throw new NotFoundException("El ingreso del interno no es válido o no existe.");
              if (ingresoInterno.esta_liberado) throw new NotFoundException("El interno se encuentra liberado en este ingreso.");
          
              if(ingresoInterno.organismo_alojamiento_id != usuario.organismo_id) 
                throw new NotFoundException("El interno no se encuentra alojado en la unidad del usuario");
      
  
              // ----------------------------------
              // BUSCAR CAUSA
              // ----------------------------------
              const dataCausa = await causaManagerRepository.findOne({
                  where: {
                      id_causa: idCausa
                  }
              });
  
              if (!dataCausa) throw new NotFoundException("La causa solicitada no existe.");
      
  
              // ----------------------------------
              // MODIFICACION DATOS DE LA CAUSA
              // ----------------------------------            
              const causaActualizada = await causaManagerRepository.update(
                  { id_causa: idCausa },
                  { expediente_ejecucion_id : null }
              );
  
              // ----------------------------------
              // REGISTRAR CAMBIO
              // ----------------------------------
              
              let dataObs = dataExpediente.obs_historial_causa + " // AGREGAR CAUSA: ID_CAUSA: " + idCausa + " fecha: " + fecha_actual;
              
              const expedienteActualizado = await expedienteManagerRepository.update(
                  { id_expediente_ejecucion: idExpediente },
                  { obs_historial_causa : dataObs }
              );
  
  
              return causaActualizada;
          }
      );

    } catch (error) {

      this.handleDBErrors(error);
      

    }
  }
  //FIN QUITAR CAUSA
  //----------------------------------------------------------------------
  

  async update(idExpediente: number, dataUpdate: UpdateExpedientesEjecucionDto, usuario:Usuario) {
        
        
    try{
      
      return await this.dataSource.transaction(async manager => {
      
        const expedienteManagerRepository = manager.getRepository(ExpedientesEjecucion);
        
        //buscar expediente antes de modificar
        let dataExpediente =  await this.expedienteEjecucionRepository
          .createQueryBuilder('c')
          .leftJoinAndSelect('c.ingreso_interno', 'ingreso')
          .where('c.id_causa = :id', { id: idExpediente })
          .andWhere('c.eliminado = false')
          .getOne();
        

        //verificar si el organismo de alojamiento corresponde al organismo del usuario
        if(dataExpediente.ingreso_interno.organismo_alojamiento_id != usuario.organismo_id) 
          throw new NotFoundException("No tiene acceso a modificar el expediente. Solo lo puede hacer el organismo donde esta alojado el interno..");
        
        //verificar si la causa esta eliminado, solo se modifican causas vigentes
        if(dataExpediente.eliminado) 
          throw new NotFoundException("No se puede modificar un expediente eliminada."); 

                      
        // -----------------------------------
        // ESTABLECER LOS OTROS EXPEDIENTES COMO NO PRINCIPALES
        // -----------------------------------
        if(dataUpdate.es_principal == true && dataExpediente.es_principal == false){

          const resultado = await expedienteManagerRepository.update(
              { ingreso_interno_id: dataExpediente.ingreso_interno_id },
              { es_principal: false }
          );
            
        }
            
        // -----------------------------------
        // GUARDAR MODIFICACION DE LA CAUSA
        // -----------------------------------
        const resultadoModificacionExpediente = await expedienteManagerRepository.update(idExpediente, dataUpdate);

        // -----------------------------------
        // RESPUESTA
        // -----------------------------------
        return resultadoModificacionExpediente;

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
