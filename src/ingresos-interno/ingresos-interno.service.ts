import { BadRequestException, ConflictException, forwardRef, HttpException, HttpStatus, Inject, Injectable, InternalServerErrorException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

import { CreateIngresosInternoDto } from './dto/create-ingresos-interno.dto';
import { CreateHistorialProcesalDto } from 'src/historial-procesal/dto/create-historial-procesal.dto';
import { DriveImagenesService } from 'src/drive-imagenes/drive-imagenes.service';
import { HistorialProcesalService } from 'src/historial-procesal/historial-procesal.service';
import { IngresoInterno } from './entities/ingresos-interno.entity';
import { Repository } from 'typeorm';
import { UpdateIngresosInternoDto } from './dto/update-ingresos-interno.dto';
import { UpdateIngresoOtraUnidadDto } from './dto/update-ingreso-otra-unidad.dto';
import { Usuario } from 'src/usuario/entities/usuario.entity';
import { TrasladosInternoService } from 'src/traslados-interno/traslados-interno.service';
import { HistorialProcesal } from 'src/historial-procesal/entities/historial-procesal.entity';
import { UpdateEgresoDto } from 'src/registro-diario/dto/update-egreso.dto';
import { UpdateEgresoInternoDto } from './dto/update-egreso-interno.dto';
import { Interno } from 'src/internos/entities/interno.entity';
import { Trimestre } from 'src/trimestres/entities/trimestre.entity';
import { Conducta } from 'src/conducta/entities/conducta.entity';
import { Concepto } from '../concepto/entities/concepto.entity';

@Injectable()
export class IngresosInternoService {
  
  constructor(
    private dataSource: DataSource,
    @InjectRepository(IngresoInterno)
    private readonly ingresossInternoRepository: Repository<IngresoInterno>,
    @Inject(forwardRef(() => TrasladosInternoService))
    private readonly trasladosInternoService: TrasladosInternoService,    
    private readonly driveImagenesService: DriveImagenesService,
    @Inject(forwardRef(() => HistorialProcesalService))
    private readonly historialProcesalService: HistorialProcesalService,
    //private readonly bitacoraProhibicionesVisitaService: BitacoraProhibicionesVisitaService
  ){}

  //NUEVO
  async create(data: CreateIngresosInternoDto, usuario: Usuario): Promise<IngresoInterno> {
    
    let fecha_actual: any = new Date().toISOString().split('T')[0];     
    
    try{
      return await this.dataSource.transaction(async manager => {
        
          const ingresosInternoRepository = manager.getRepository(IngresoInterno);
          const internoRepository = manager.getRepository(Interno);
  
          // -----------------------------------
          // VALIDAR INGRESO
          // -----------------------------------
          const ingresoVigente = await ingresosInternoRepository.findOne(
            {        
              where: {
                interno_id: data.interno_id,
                eliminado: false,
                esta_liberado: false
              }
            }
          ); 
    
          //verificar si hay un ingreso vigente para este interno
          if(ingresoVigente) 
            throw new NotFoundException("El interno tiene un ingreso vigente actualmente.");
          
              
          //cargar datos por defecto
          data.fecha_carga = fecha_actual;
          data.organismo_alojamiento_id = usuario.organismo_id;
          data.usuario_carga_id = usuario.id_usuario;
          data.organismo_carga_id = usuario.organismo_id;
          
  
  
          // -----------------------------------
          // GUARDAR INGRESO
          // -----------------------------------
          const nuevaHuella = ingresosInternoRepository.create(data);
  
          const ingresoGuardado = await ingresosInternoRepository.save(nuevaHuella);    
  
          // -----------------------------------
          // REGISTRAR CAMBIO EN ORGANISMO DE INTERNO
          // -----------------------------------
          const resultado = await internoRepository.update(
              { id_interno: data.interno_id },
              { organismo_id: usuario.organismo_id }
          );
  
          if (resultado.affected !== 1) {
              throw new NotFoundException(
                  "No se encontró el interno para actualizar su organismo."
              );
          }
  
          // -----------------------------------
          // RESPUESTA
          // -----------------------------------
          return ingresoGuardado;

      });
    } catch (error) {

      this.handleDBErrors(error);
      throw error;

    }
    
  }
  //FIN NUEVO....................................................

  //BUSCAR TODOS
  async findAll() {
    return await this.ingresossInternoRepository.find(
      {
          order:{
              id_ingreso_interno: "DESC"
          }
      }
    );
  }
  //FIN BUSCAR TODOS...........................................

  //BUSCAR  XINTERNO
  async findXInterno(id_internox: number) { 
      const ingreso = await this.ingresossInternoRepository.findOne(
        {        
          where: {
            interno_id: id_internox,
            eliminado: false,
            esta_liberado: false
          }
        }
      );   
      
      if(ingreso){
        
        //obtener url de la imagen en drive y agregado en la respuesta
        const fileFotoFrente = await this.driveImagenesService.getFileByName(ingreso.interno.foto, "interno");        
        if(fileFotoFrente){
          ingreso.interno.foto = await fileFotoFrente.webContentLink;
        } else{
          ingreso.interno.foto = null;
        }
        
        const fileFotoPI = await this.driveImagenesService.getFileByName(ingreso.interno.fotoPI, "interno");        
        if(fileFotoPI){
          ingreso.interno.fotoPI = await fileFotoPI.webContentLink;
        } else{
          ingreso.interno.fotoPI = null;
        }

        const fileFotoPD = await this.driveImagenesService.getFileByName(ingreso.interno.fotoPD, "interno");        
        if(fileFotoPD){
          ingreso.interno.fotoPD = await fileFotoPD.webContentLink;
        } else{
          ingreso.interno.fotoPD = null;
        }
        
      }

      return ingreso;    
  }
  //FIN BUSCAR  XINTERNO..................................................................

  //BUSCAR  XORGANISMO
  async findListaXOrganismo(id_organismox: number) {    
    
      return await this.dataSource.transaction(async manager => {

          const ingresoInternoManagerRepository = manager.getRepository(IngresoInterno);

          const listaIngresoInterno = await ingresoInternoManagerRepository
              .createQueryBuilder('ingresos')                   
              //DATOS DE INTERNO
              .leftJoinAndSelect('ingresos.interno', 'interno')  
              .leftJoinAndSelect('interno.sexo', 'sexo') // Relación
              //DATOS DE INGRESO
              .innerJoinAndSelect('ingresos.estado_procesal', 'estado_procesal')
              .innerJoinAndSelect('ingresos.jurisdiccion', 'jurisdiccion')
              .innerJoinAndSelect('ingresos.reingreso', 'reingreso')
              .innerJoinAndSelect('ingresos.tipo_defensor', 'tipo_defensor')
              .innerJoinAndSelect('ingresos.situacion_provisoria', 'situacion_provisoria')
              .leftJoinAndSelect(
                'ingresos.causas', 'causas',
                `
                  causas.es_principal = :esPrincipal
                  AND causas.eliminado = :esEliminado
                  `,
                  {
                      esPrincipal: true,
                      esEliminado: false
                  }
              )
              .leftJoinAndSelect('causas.prision_reclusion', 'prision_reclusion')
              .leftJoinAndSelect('causas.tipo_delito', 'tipo_delito')
              .leftJoinAndSelect('causas.estado_procesal', 'estado_procesal_causa')
              .leftJoinAndSelect('causas.jurisdiccion', 'jurisdiccion_causa')
              .leftJoinAndSelect('causas.juzgado', 'juzgado')
              .leftJoinAndSelect('causas.reincidencia', 'reincidencia')   
              .leftJoinAndSelect('causas.tipo_defensor', 'tipo_defensor_causa')  
              .leftJoinAndSelect('causas.tribunal_condena', 'tribunal_condena')          
              .where('ingresos.organismo_alojamiento_id = :idOrganismo', { idOrganismo: id_organismox})    
              .andWhere('ingresos.esta_liberado = :estaLiberado', {
                  estaLiberado: false
              })    
              .orderBy('interno.apellido', 'ASC')
              .addOrderBy('interno.nombre', 'ASC') // 2º criterio
              .getMany();


          return listaIngresoInterno;

      });
          
  }
  //FIN BUSCAR  XORGANISMO..................................................................

  //BUSCAR  X CONTAR ORGANISMO
  async contarIngresosPorEstadoProcesal(id_organismox: number) {

    // Consulta agrupada
    const cantidades = await this.ingresossInternoRepository
      .createQueryBuilder('i')
      .select('i.estado_procesal_id', 'estado_procesal_id')
      .addSelect('i.jurisdiccion_id', 'jurisdiccion_id')
      .addSelect('COUNT(*)', 'cantidad')
      .where('i.organismo_alojamiento_id = :id', {
        id: id_organismox
      })
      .andWhere('i.esta_liberado = :liberado', {
        liberado: false
      })
      .groupBy('i.estado_procesal_id')
      .addGroupBy('i.jurisdiccion_id')
      .orderBy('i.estado_procesal_id', 'ASC')
      .getRawMany();
  
    // Estados posibles
    const estadosProcesales = ['A', 'P', 'PROC'];
  
    // Jurisdicciones posibles
    const jurisdicciones = ['P', 'F'];
  
    // Armar resultado completo
    const resultadoFinal = [];
  
    for (const estado of estadosProcesales) {
  
      for (const jurisdiccion of jurisdicciones) {
  
        const encontrado = cantidades.find(
          x =>
            x.estado_procesal_id === estado &&
            x.jurisdiccion_id === jurisdiccion
        );
  
        resultadoFinal.push({
          estado_procesal_id: estado,
          jurisdiccion_id: jurisdiccion,
          cantidad: encontrado
            ? Number(encontrado.cantidad)
            : 0
        });
      }
    }

  return resultadoFinal;
  }
  //FIN BUSCAR  X CONTAR ORGANISMO..................................................................

  //BUSCAR  XID
  async findOne(id: number) {

    const respuesta = await this.ingresossInternoRepository.findOneBy({id_ingreso_interno: id});
    if (!respuesta) throw new NotFoundException("El ingreso solicitado no existe.");
    return respuesta;
  }
  //FIN BUSCAR  XID..................................................................
  
  //INGRESAR DESDE OTRA UNIDAD
  async updateIngresarDesdeOtraUnidad(id: number, data: UpdateIngresoOtraUnidadDto, usuario:Usuario) {
        
    
    //buscar ingreso antes de modificar
    let dataIngreso = await this.findOne(id);
    
    //verificar si el ingreso esta como liberado, solo se modifican ingresos vigentes
    if(dataIngreso.esta_liberado) 
      throw new UnprocessableEntityException("No se puede modificar los datos de ingreso. El interno esta liberado.");

    //verificar si el ingreso esta eliminado, solo se modifican ingresos vigentes
    if(dataIngreso.eliminado) 
      throw new UnprocessableEntityException("No se puede modificar un ingreso eliminado");

    //verificar si el organismo del ingreso corresponde al organismo del usuario
    if(dataIngreso.organismo_alojamiento_id == usuario.organismo_id)
      throw new UnprocessableEntityException("El interno ya se encuentra alojado en esta unidad.");
    
    //verificar si el organismo del ingreso corresponde al organismo del usuario
    if(dataIngreso.organismo_alojamiento_id != usuario.organismo_id) {     
      //buscar ultimo traslado del interno   
      let dataTraslado = await this.trasladosInternoService.findUltimoTraladoXIngreso(dataIngreso.id_ingreso_interno);
      
      if(!dataTraslado) 
        throw new NotFoundException("El interno no tiene un traslado efectuado.");

      //verificar si el organismo destino del traslado corresponde al organismo del usuario
      if(dataTraslado.organismo_destino_id != usuario.organismo_id) 
        throw new NotFoundException("El interno no tiene un traslado a esta unidad.");
      
      //verificar si el traslado esta pendiente para poder aceptar o rechazar
      if(dataTraslado.estado_traslado == "Pendiente") 
        throw new UnprocessableEntityException("El traslado debe ser aceptado para poder dar ingreso al interno.");
      
      data.organismo_procedencia_id = dataIngreso.organismo_alojamiento_id;
      data.organismo_alojamiento_id = usuario.organismo_id;
    }

    try{
      //actualiza los datos de ingreso
      const respuesta = await this.ingresossInternoRepository.update(id, data);
      
      return respuesta;
    }
    catch(error){
      
      this.handleDBErrors(error); 
    }   
  }  
  //FIN INGRESAR DESDE OTRA UNIDAD..................................................

  //CARGAR PROGRESIVIDAD
  async updateCargarAlojamiento(idIngreso: number, dataIngresoRequest: UpdateIngresosInternoDto, dataHistorialRequest: CreateHistorialProcesalDto, usuario:Usuario) {
        
    try{
      let resultado;

      await this.dataSource.transaction(async (manager) => {
  
        // ⚠️ IMPORTANTE: usar manager también para leer
        const dataIngreso = await manager.findOne(IngresoInterno, {
          where: { id_ingreso_interno: idIngreso }
        });
  
        if (!dataIngreso) {
          throw new NotFoundException("Ingreso no encontrado");
        }
  
        // validaciones
        if (dataIngreso.organismo_alojamiento_id != usuario.organismo_id) 
          throw new NotFoundException("No tiene acceso a modificar este registro.");
  
        if (dataIngreso.esta_liberado) 
          throw new NotFoundException("El interno está liberado.");
  
        if (dataIngreso.eliminado) 
          throw new NotFoundException("El ingreso está eliminado");
  
        const fecha_actual: any = new Date().toISOString().split('T')[0];
          
       
        //controlar si hubo cambios
        if(
          dataIngresoRequest.pabellon_id == dataIngreso.pabellon_id 
          && dataIngresoRequest.celda == dataIngreso.celda 
          && dataIngresoRequest.tiene_programa_puerta == dataIngreso.tiene_programa_puerta
          && dataIngresoRequest.situacion_provisoria_id == dataIngreso.situacion_provisoria_id
        ) throw new UnprocessableEntityException("No se realizo la edicion porque no hubo cambios en el estado deL ALOJAMIENTO");

                
        // seteo historial
        dataHistorialRequest.ingreso_interno_id = idIngreso;
        dataHistorialRequest.tipo_historial_procesal_id = 6;   
        dataHistorialRequest.motivo = "ALOJAMIENTO";     
        dataHistorialRequest.fecha_carga = fecha_actual;
        dataHistorialRequest.organismo_id = usuario.organismo_id;
        dataHistorialRequest.usuario_id = usuario.id_usuario;
  
        // update
        const respuesta = await manager.update(
          IngresoInterno,
          idIngreso,
          dataIngresoRequest
        );
  
        resultado = respuesta;

        if (respuesta.affected !== 1) {
          throw new Error("No se pudo actualizar el ingreso");
        }
  
        // guardar historial ( usando manager)
        if(dataIngresoRequest.progresividad_id != 1 && dataIngresoRequest.progresividad_id != 2 ){
          await this.historialProcesalService.createLocal(dataHistorialRequest, manager);
        }
      });
  
      return resultado;

    }
    catch(error){
      
      this.handleDBErrors(error); 
    }   
  }  
  //FIN CARGAR PROGRESIVIDAD

  //CARGAR PROGRESIVIDAD
  async updateCargarProgresividad(idIngreso: number, dataIngresoRequest: UpdateIngresosInternoDto, dataHistorialRequest: CreateHistorialProcesalDto, usuario:Usuario) {
        
    try{
      let resultado;

      await this.dataSource.transaction(async (manager) => {
  
        // ⚠️ IMPORTANTE: usar manager también para leer
        const dataIngreso = await manager.findOne(IngresoInterno, {
          where: { id_ingreso_interno: idIngreso }
        });
  
        if (!dataIngreso) {
          throw new NotFoundException("Ingreso no encontrado");
        }
  
        // validaciones
        if (dataIngreso.organismo_alojamiento_id != usuario.organismo_id) 
          throw new NotFoundException("No tiene acceso a modificar este registro.");
  
        if (dataIngreso.esta_liberado) 
          throw new NotFoundException("El interno está liberado.");
  
        if (dataIngreso.eliminado) 
          throw new NotFoundException("El ingreso está eliminado");
  
        const fecha_actual: any = new Date().toISOString().split('T')[0];
  
        //controlar periodo observacion
        if(dataIngresoRequest.progresividad_id == 4){
          //controlar si hubo cambios
          if(dataIngresoRequest.progresividad_id == dataIngreso.progresividad_id) throw new UnprocessableEntityException("No se realizo la edicion porque no hubo cambios en el estado de la PROGRESIVIDAD");

          if(dataIngresoRequest.fase_id != 1) throw new UnprocessableEntityException("El periodo de OBSERVACION no debe tener fases");
          
          if(dataIngresoRequest.tiene_extramuro || dataIngresoRequest.tiene_granja || dataIngresoRequest.tiene_semilibertad || dataIngresoRequest.tiene_transitoria)
            throw new UnprocessableEntityException("El periodo de OBSERVACION no debe tener extramuro,  granja, semilibertad o transitoria.");

          dataHistorialRequest.motivo = "PERIODO OBSERVACION";
        }

        //controlar periodo tratamiento
        if(dataIngresoRequest.progresividad_id == 6){
          //controlar si hubo cambios
          if(dataIngresoRequest.progresividad_id == dataIngreso.progresividad_id && dataIngresoRequest.fase_id == dataIngreso.fase_id && dataIngresoRequest.tiene_extramuro == dataIngreso.tiene_extramuro) throw new UnprocessableEntityException("No se realizo la edicion porque no hubo cambios en el estado de la PROGRESIVIDAD");

          if(dataIngresoRequest.fase_id != 4 && dataIngresoRequest.tiene_extramuro == true){
            throw new UnprocessableEntityException("Solo la fase de confianza puede tener extramuro");
          }

          if(dataIngresoRequest.tiene_granja || dataIngresoRequest.tiene_semilibertad || dataIngresoRequest.tiene_transitoria)
            throw new UnprocessableEntityException("El periodo de TRATAMIENTO no debe tener granja, semilibertad o transitoria.");
          
          if(dataIngresoRequest.fase_id == 2){
      
            dataHistorialRequest.motivo = "PERIODO TRATAMIENTO - SOCIALIZACION";
          }
          if(dataIngresoRequest.fase_id == 3){
            
            dataHistorialRequest.motivo = "PERIODO TRATAMIENTO - CONSOLIDACION";
          }
          if(dataIngresoRequest.fase_id == 4){
            
            dataHistorialRequest.motivo = "PERIODO TRATAMIENTO - CONFIANZA";
          }
        }

        //controlar periodo prueba
        if(dataIngresoRequest.progresividad_id == 5){
          //controlar si hubo cambios
          if(dataIngresoRequest.progresividad_id == dataIngreso.progresividad_id && dataIngresoRequest.tiene_granja == dataIngreso.tiene_granja && dataIngresoRequest.tiene_semilibertad == dataIngreso.tiene_semilibertad && dataIngresoRequest.tiene_transitoria == dataIngreso.tiene_transitoria) throw new UnprocessableEntityException("No se realizo la edicion porque no hubo cambios en el estado de la PROGRESIVIDAD");

          if(dataIngresoRequest.fase_id != 1) throw new UnprocessableEntityException("El periodo de PRUEBA no debe tener fases");
          
          if(dataIngresoRequest.tiene_extramuro)
            throw new UnprocessableEntityException("El periodo de PRUEBA no debe tener extramuro");

          dataHistorialRequest.motivo = "PERIODO PRUEBA";
        }

        //controlar periodo libertad condicional
        if(dataIngresoRequest.progresividad_id == 3){
          if(dataIngresoRequest.fase_id != 1) throw new UnprocessableEntityException("El periodo de LIBERTAD CONDICIONAL no debe tener fases");
          
          if(dataIngresoRequest.tiene_extramuro || dataIngresoRequest.tiene_granja || dataIngresoRequest.tiene_semilibertad || dataIngresoRequest.tiene_transitoria)
            throw new UnprocessableEntityException("El periodo de LIBERTAD CONDICIONAL no debe tener extramuro,  granja, semilibertad o transitoria.");

          dataHistorialRequest.motivo = "PERIODO LIBERTAD CONDICIONAL";
        }

        // seteo historial
        dataHistorialRequest.ingreso_interno_id = idIngreso;
        dataHistorialRequest.tipo_historial_procesal_id = 4;        
        dataHistorialRequest.fecha_carga = fecha_actual;
        dataHistorialRequest.organismo_id = usuario.organismo_id;
        dataHistorialRequest.usuario_id = usuario.id_usuario;
  
        // update
        const respuesta = await manager.update(
          IngresoInterno,
          idIngreso,
          dataIngresoRequest
        );
  
        resultado = respuesta;

        if (respuesta.affected !== 1) {
          throw new Error("No se pudo actualizar el ingreso");
        }
  
        // guardar historial ( usando manager)
        if(dataIngresoRequest.progresividad_id != 1 && dataIngresoRequest.progresividad_id != 2 ){
          await this.historialProcesalService.createLocal(dataHistorialRequest, manager);
        }
      });
  
      return resultado;

    }
    catch(error){
      
      this.handleDBErrors(error); 
    }   
  }  
  //FIN CARGAR PROGRESIVIDAD

  //CARGAR EGRESO
  async updateEgreso(idIngreso: number, dataIngresoRequest: UpdateEgresoInternoDto, dataHistorialRequest: CreateHistorialProcesalDto, usuario:Usuario) {
        
    try{
      
      let resultado;

      await this.dataSource.transaction(async (manager) => {
  
        // ⚠️ IMPORTANTE: usar manager también para leer
        const dataIngreso = await manager.findOne(IngresoInterno, {
          where: { id_ingreso_interno: idIngreso }
        });
  
        if (!dataIngreso) {
          throw new NotFoundException("Ingreso no encontrado");
        }
  
        // validaciones
        if (dataIngreso.organismo_alojamiento_id != usuario.organismo_id) 
          throw new NotFoundException("No tiene acceso a modificar este registro.");
  
        if (dataIngreso.esta_liberado) 
          throw new NotFoundException("El interno ya estaba liberado.");
  
        if (dataIngreso.eliminado) 
          throw new NotFoundException("El ingreso está eliminado");
  
        const fecha_actual: any = new Date().toISOString().split('T')[0];
               

        // seteo historial
        dataHistorialRequest.ingreso_interno_id = idIngreso;
        dataHistorialRequest.tipo_historial_procesal_id = 1;        
        dataHistorialRequest.fecha_carga = fecha_actual;
        dataHistorialRequest.organismo_id = usuario.organismo_id;
        dataHistorialRequest.usuario_id = usuario.id_usuario;
  
        // update
        const respuesta = await manager.update(
          IngresoInterno,
          idIngreso,
          dataIngresoRequest
        );
        
        resultado = respuesta;

        if (respuesta.affected !== 1) {
          throw new Error("No se pudo actualizar el ingreso");
        }
  
        // guardar historial ( usando manager)
        await this.historialProcesalService.createLocal(dataHistorialRequest, manager);
  
      });
  
      return resultado;

    }
    catch(error){
      
      this.handleDBErrors(error); 
    }   
  }  
  //FIN CARGAR EGRESO

  //CARGAR PROGRESIVIDAD
  async updateEstablecerConductaConcepto(idIngreso: number, dataIngresoRequest: UpdateIngresosInternoDto, dataHistorialRequest: CreateHistorialProcesalDto, usuario:Usuario) {
        
    try{
      let resultado;

      await this.dataSource.transaction(async (manager) => {
  
        // ⚠️ IMPORTANTE: usar manager también para leer
        const dataIngreso = await manager.findOne(IngresoInterno, {
          where: { id_ingreso_interno: idIngreso }
        });
  
        if (!dataIngreso) {
          throw new NotFoundException("Ingreso no encontrado");
        }
  
        // validaciones
        if (dataIngreso.organismo_alojamiento_id != usuario.organismo_id) 
          throw new NotFoundException("No tiene acceso a modificar este registro.");
  
        if (dataIngreso.esta_liberado) 
          throw new NotFoundException("El interno está liberado.");
  
        if (dataIngreso.eliminado) 
          throw new NotFoundException("El ingreso está eliminado");
  
        const fecha_actual: any = new Date().toISOString().split('T')[0];
                
                
        // seteo historial
        const trimestre = await manager.findOne(Trimestre, {
          where: { id_trimestre: dataIngresoRequest.trimestre_id }
        });

        const conducta = await manager.findOne(Conducta, {
          where: { id_conducta: dataIngresoRequest.conducta_id }
        });

        const concepto = await manager.findOne(Concepto, {
          where: { id_concepto: dataIngresoRequest.concepto_id }
        });
        
        let detalleConductaConcepto = "Trimestre: " + trimestre.trimestre 
          + ", Conducta: " + conducta.conducta + ", Concepto: " + concepto.concepto;

        dataHistorialRequest.ingreso_interno_id = idIngreso;
        dataHistorialRequest.tipo_historial_procesal_id = 1;   
        dataHistorialRequest.motivo = "CONDUCTA/CONCEPTO"; 
        dataHistorialRequest.detalle = detalleConductaConcepto;   
        dataHistorialRequest.fecha_carga = fecha_actual;
        dataHistorialRequest.organismo_id = usuario.organismo_id;
        dataHistorialRequest.usuario_id = usuario.id_usuario;
  
        // update
        const respuesta = await manager.update(
          IngresoInterno,
          idIngreso,
          dataIngresoRequest
        );
  
        resultado = respuesta;

        if (respuesta.affected !== 1) {
          throw new Error("No se pudo actualizar el ingreso");
        }
  
        // guardar historial ( usando manager)
        if(dataIngresoRequest.progresividad_id != 1 && dataIngresoRequest.progresividad_id != 2 ){
          await this.historialProcesalService.createLocal(dataHistorialRequest, manager);
        }
      });
  
      return resultado;

    }
    catch(error){
      
      this.handleDBErrors(error); 
    }   
  }  
  //FIN CARGAR PROGRESIVIDAD

  async update(id: number, data: UpdateIngresosInternoDto, usuario:Usuario) {
   
    try{
      //buscar ingreso antes de modificar
      let dataIngreso = await this.findOne(id);
      
      //verificar si el organismo del ingreso corresponde al organismo del usuario
      if(dataIngreso.organismo_alojamiento_id != usuario.organismo_id) 
        throw new NotFoundException("No tiene acceso a modificar este registro. No coincide el organismo al que pertece el usuario con el organismo de alojamiento.");
              
      //verificar si el ingreso esta vigente, solo se modifican ingresos vigentes
      if(dataIngreso.esta_liberado) 
        throw new NotFoundException("No se puede modificar los datos de ingreso. El interno esta liberado.");

      //verificar si la prohibicion esta vigente, solo se modifican prohibiciones vigentes
      if(dataIngreso.eliminado) 
        throw new NotFoundException("No se puede modificar un ingreso eliminado");
    
      //actualiza los datos de ingreso
      const respuesta = await this.ingresossInternoRepository.update(id, data);
      
      return respuesta;
    }
    catch(error){
      
      this.handleDBErrors(error); 
    }   
  }  

  //MANEJO DE ERRORES
  private handleDBErrors(error: any): never {
    
    // Respetar las excepciones HTTP de NestJS
    if (error instanceof HttpException) {
        throw error;
    }

    // Error por registro duplicado en MySQL
    if (error.code === 'ER_DUP_ENTRY') {
        throw new BadRequestException(error.sqlMessage);
    }

    // Otros errores
    console.error(error);

    throw new InternalServerErrorException(error.message);
  }
  //FIN MANEJO DE ERRORES........................................
}
