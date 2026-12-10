import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateInternoDto } from './dto/create-interno.dto';
import { UpdateInternoDto } from './dto/update-interno.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Interno } from './entities/interno.entity';
import { DataSource, Repository } from 'typeorm';
import { DriveImagenesService } from 'src/drive-imagenes/drive-imagenes.service';
import { Usuario } from 'src/usuario/entities/usuario.entity';
import { CreateInternoUnidadDto } from './dto/create-interno-unidad.dto';
import { plainToInstance } from 'class-transformer';
import { IngresoInterno } from 'src/ingresos-interno/entities/ingresos-interno.entity';
import { UpdateInternoControlProntuarios } from './dto/update-interno-control-prontuarios.dto';
import { UpdateInternoProntuarios } from './dto/update-interno-prontuarios.dto';
import { BitacoraInterno } from 'src/bitacora-interno/entities/bitacora-interno.entity';
import { CreateBitacoraInternoDto } from 'src/bitacora-interno/dto/create-bitacora-interno.dto';
import { UpdateInternoDatosPersonalesDto } from './dto/update-interno-datospersonales.dto';
import { UpdateInternoCaracteristicasPersonalesDto } from './dto/update-interno-caracteristicaspersonales.dto';
import { UpdateInternoDatosFiliatoriosDto } from './dto/update-interno-datosfiliatorios.dto';

@Injectable()
export class InternosService {
  constructor(

    private dataSource: DataSource,
    
    @InjectRepository(Interno)
    private readonly internoRepository: Repository<Interno>,

    @InjectRepository(IngresoInterno)
    private readonly ingresossInternoRepository: Repository<IngresoInterno>,
        
    private readonly driveImagenesService: DriveImagenesService,
  ){}
  
  async create(createDto: CreateInternoUnidadDto, usuariox: Usuario) {
    let num_tramite_nuevo:number = 0;
    // Convertir y excluir propiedades no deseadas
    // const createDto = plainToInstance(CreateInternoDto, createUnidadDto, {
    //   excludeExtraneousValues: true, // Solo incluye propiedades decoradas en CreateInternoDto
    // });

    //identificar si el usuario es de una unidad carcelaria o de una alcaidia
    if(usuariox.organismo_id == 9){
      createDto.num_alc_1 = createDto.prontuario;
      createDto.prontuario = null;
    }

    if(usuariox.organismo_id == 20){
      createDto.num_alc_2 = createDto.prontuario;
      createDto.prontuario = null;
    }

    if(usuariox.organismo_id == 21){
      createDto.num_alc_1 = createDto.prontuario;
      createDto.prontuario = null;
    }

    //obtener numero de interno
    const num_interno_max = await this.internoRepository.createQueryBuilder('internos')
    .select('COUNT(internos.codigo)','num_max')
    .where('internos.organismo_carga_id = :organismo_id', {organismo_id: usuariox.organismo_id})
    .getRawOne();
   
    if(!num_interno_max) {
      num_interno_max.num_max = 0;
    }      
    num_tramite_nuevo = parseInt(num_interno_max.num_max) + 1;

    //cargar datos por defecto
    createDto.codigo = usuariox.organismo_id + "-" + num_tramite_nuevo;
    createDto.organismo_id = usuariox.organismo_id;
    createDto.usuario_carga_id = usuariox.id_usuario;
    createDto.organismo_carga_id = usuariox.organismo_id;

    try {

      const nuevo: Interno = await this.internoRepository.create(createDto);

      return await this.internoRepository.save(nuevo);

    } catch (error) {      

      if(error.code=='ER_DUP_ENTRY'){
      
        let existe = await this.internoRepository.findOneBy({prontuario: createDto.prontuario});
        if(existe) throw new BadRequestException ("El prontuario/numero alcaidia, ya existe.");
      }   

      throw new InternalServerErrorException('Error al crear el interno: ' + error.message);
    }
  }

  async findAll() {
    return await this.internoRepository.find(
      {
        order:{
            apellido: "ASC"
        }
      }
    );
  }
  
  //BUSCAR LISTA POR PRONTUARIO
  async findListaXProntuario(prontuariox: number) {

    return this.internoRepository
      .createQueryBuilder('interno')
      .select(['interno.id_interno', 'interno.apellido', 'interno.nombre', 'interno.prontuario', 'interno.num_alc_1', 'interno.num_alc_2', 'interno.num_alc_3']) // Campos específicos
      .leftJoinAndSelect('interno.sexo', 'sexo') // Relación
      .where('interno.prontuario = :prontuario', {prontuario: prontuariox})
      .orderBy('interno.apellido', 'ASC')
      .getMany();

  }
  //FIN BUSCAR LISTA POR PRONTUARIO....................................

  //BUSCAR LISTA POR UNIDAD
  async findListaXUnidad(id_organismox: number) {
    
    return this.internoRepository
      .createQueryBuilder('interno')
      .select(['interno.id_interno', 'interno.apellido', 'interno.nombre', 'interno.prontuario', 'interno.num_alc_1', 'interno.num_alc_2', 'interno.num_alc_3']) // Campos específicos
      .leftJoinAndSelect('interno.sexo', 'sexo') // Relación
      .leftJoinAndSelect('interno.ingresos', 'ingresos')
      .innerJoinAndSelect('ingresos.estado_procesal', 'estado_procesal')
      .innerJoinAndSelect('ingresos.jurisdiccion', 'jurisdiccion')
      .innerJoinAndSelect('ingresos.reingreso', 'reingreso')
      .innerJoinAndSelect('ingresos.tipo_defensor', 'tipo_defensor')
      .innerJoinAndSelect('ingresos.situacion_provisoria', 'situacion_provisoria')
      .leftJoinAndSelect('ingresos.causas', 'causas')
      .leftJoinAndSelect('causas.prision_reclusion', 'prision_reclusion')
      .leftJoinAndSelect('causas.tipo_delito', 'tipo_delito')
      .leftJoinAndSelect('causas.estado_procesal', 'estado_procesal_causa')
      .leftJoinAndSelect('causas.jurisdiccion', 'jurisdiccion_causa')
      .leftJoinAndSelect('causas.juzgado', 'juzgado')
      .leftJoinAndSelect('causas.reincidencia', 'reincidencia')
      .leftJoinAndSelect('causas.tipo_defensor', 'tipo_defensor_causa')
      .leftJoinAndSelect('causas.tribunal_condena', 'tribunal_condena')
      .where('ingresos.organismo_alojamiento_id = :idOrg', {idOrg: id_organismox})
      .andWhere('ingresos.esta_liberado = :liberado', { liberado: false })
      .orderBy('interno.apellido', 'ASC')
      .addOrderBy('interno.nombre', 'ASC') // 2º criterio
      .getMany();

  }
  //FIN BUSCAR LISTA POR UNIDAD....................................

  //BUSCAR LISTA POR APELLIDO
  async findListaXApellido(apellidox: string, id_organismox: number) {
    
    return this.internoRepository
      .createQueryBuilder('interno')
      .select(['interno.id_interno', 'interno.apellido', 'interno.nombre', 'interno.prontuario', 'interno.num_alc_1', 'interno.num_alc_2', 'interno.num_alc_3']) // Campos específicos
      .leftJoinAndSelect('interno.sexo', 'sexo') // Relación
      .leftJoin('interno.ingresos', 'ingresos')
      .where('interno.apellido LIKE :apellido', {apellido: `%${apellidox}%`})
      .andWhere('ingresos.organismo_alojamiento_id = :idOrg', {
        idOrg: id_organismox,
      })
      .andWhere('ingresos.esta_liberado = :liberado', { liberado: false })
      //.andWhere('interno.organismo_id = :id_organismo', {id_organismo: id_organismox})
      .orderBy('interno.apellido', 'ASC')
      .addOrderBy('interno.nombre', 'ASC') // 2º criterio
      .getMany();
  }
  //FIN BUSCAR LISTA POR APELLIDO....................................

  //BUSCAR LISTA POR APELLIDO
  async findListaXApellidoGeneral(apellidox: string) {
    
    return this.internoRepository
      .createQueryBuilder('interno')
      .select(['interno.id_interno', 'interno.apellido', 'interno.nombre', 'interno.prontuario', 'interno.num_alc_1', 'interno.num_alc_2', 'interno.num_alc_3']) // Campos específicos
      .leftJoinAndSelect('interno.sexo', 'sexo') // Relación
      .where('interno.apellido LIKE :apellido', {apellido: `%${apellidox}%`})
      .orderBy('interno.apellido', 'ASC')
      .addOrderBy('interno.nombre', 'ASC') // 2º criterio
      .getMany();
  }
  //FIN BUSCAR LISTA POR APELLIDO....................................



  //BUSCAR  XPRONTUARIO
  async findXProntuario(prontuariox: number) {
    
    const respuesta = await this.internoRepository.findOneBy({prontuario: prontuariox});
    if (!respuesta) throw new NotFoundException("El elemento solicitado no existe.");
    return respuesta;
  }
  //FIN BUSCAR  XPRONTUARIO..................................................................

  //BUSCAR  XCODIGO
  async findXCodigo(codigox: string) {
    
    const respuesta = await this.internoRepository.findOneBy({codigo: codigox});
    if (!respuesta) throw new NotFoundException("El elemento solicitado no existe.");
    return respuesta;
  }
  //FIN BUSCAR  XCODIGO..................................................................


  async findOne(id: number) {
    const respuesta = await this.internoRepository.findOneBy({id_interno: id});
    if (!respuesta) throw new NotFoundException("El elemento solicitado no existe.", "verificque el id del ciudadano");
    
    if(respuesta){
        
      //obtener url de la imagen en drive y agregado en la respuesta
      const fileFotoFrente = await this.driveImagenesService.getFileByName(respuesta.foto, "interno");        
      if(fileFotoFrente){
        respuesta.foto = await fileFotoFrente.webContentLink;
      } else{
        respuesta.foto = null;
      }
      
      const fileFotoPI = await this.driveImagenesService.getFileByName(respuesta.fotoPI, "interno");        
      if(fileFotoPI){
        respuesta.fotoPI = await fileFotoPI.webContentLink;
      } else{
        respuesta.fotoPI = null;
      }

      const fileFotoPD = await this.driveImagenesService.getFileByName(respuesta.fotoPD, "interno");        
      if(fileFotoPD){
        respuesta.fotoPD = await fileFotoPD.webContentLink;
      } else{
        respuesta.fotoPD = null;
      }
      
    }

    return respuesta;
  }

  async update(id_interno: number, updateDto: UpdateInternoDto, usuario:Usuario, motivo_modificacion: string) {
   
    return await this.dataSource.transaction(
        async manager => {

            const internoManagerRepository = manager.getRepository(Interno);
            const ingresoInternonternoManagerRepository = manager.getRepository(IngresoInterno);
            const bitacoraInternoManagerRepository = manager.getRepository(BitacoraInterno);


            // ----------------------------------
            // BUSCAR INTERNO
            // ----------------------------------

            const dataIngreso = await ingresoInternonternoManagerRepository.findOne({
                where: {
                    interno_id: id_interno,
                    esta_liberado: false,
                    eliminado: false
                }
            });

            if (!dataIngreso) throw new NotFoundException("El interno no tiene un ingreso en el S.P.P.S.");
    
            //verificar si el organismo del ingreso corresponde al organismo del usuario
            if(dataIngreso.organismo_alojamiento_id != usuario.organismo_id) 
              throw new NotFoundException("No tiene acceso a modificar este interno. No coincide el organismo al que pertece el usuario con el organismo de alojamiento.");
            
            //verificar si el ingreso esta vigente, solo se modifican ingresos vigentes
            if(dataIngreso.esta_liberado) 
              throw new NotFoundException("No se puede modificar los datos. El interno esta liberado.");
   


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


    //buscar ingreso del interno antes de modificar

    const dataIngreso = await this.ingresossInternoRepository.findOne(
      {        
        where: {
          interno_id: id_interno,
          esta_liberado: false,
          eliminado: false
        }       
      }
    );   
    
    if (!dataIngreso) throw new NotFoundException("El interno no tiene un ingreso en el S.P.P.S.");
    
    //verificar si el organismo del ingreso corresponde al organismo del usuario
    if(dataIngreso.organismo_alojamiento_id != usuario.organismo_id) 
      throw new NotFoundException("No tiene acceso a modificar este interno. No coincide el organismo al que pertece el usuario con el organismo de alojamiento.");
    
    //verificar si el ingreso esta vigente, solo se modifican ingresos vigentes
    if(dataIngreso.esta_liberado) 
      throw new NotFoundException("No se puede modificar los datos. El interno esta liberado.");
   
    try{
      const respuesta = await this.internoRepository.update(id_interno, updateDto);
      if((await respuesta).affected == 0){
        await this.findOne(id_interno);
      } 
      return respuesta;
    }
    catch(error){
      
      this.handleDBErrors(error); 
    }   
    
  }

  async updateProntuario(id_interno: number, updateDto: UpdateInternoControlProntuarios, usuario:Usuario) {
   
    //buscar ingreso del interno antes de modificar
    //let dataIngreso = await this.findOne(id);
    const dataIngreso = await this.ingresossInternoRepository.findOne(
      {        
        where: {
          interno_id: id_interno,
          esta_liberado: false,
          eliminado: false
        }       
      }
    );   
    
    if (!dataIngreso) throw new NotFoundException("El interno no tiene un ingreso en el S.P.P.S.");
    
    //verificar si el organismo del ingreso corresponde al organismo del usuario
    if(dataIngreso.organismo_alojamiento_id != usuario.organismo_id) 
      throw new NotFoundException("No tiene acceso a modificar este interno. No coincide el organismo al que pertece el usuario con el organismo de alojamiento.");
    
    //verificar si el ingreso esta vigente, solo se modifican ingresos vigentes
    if(dataIngreso.esta_liberado) 
      throw new NotFoundException("No se puede modificar los datos. El interno esta liberado.");
   
    //identificar si el usuario es de una unidad carcelaria o de una alcaidia
    let updateProntuarioDto = new UpdateInternoProntuarios;

    updateProntuarioDto.prontuario = updateDto.numero_cambio;

    if(usuario.organismo_id == 9){
      updateProntuarioDto.num_alc_1 = updateDto.numero_cambio;
      updateProntuarioDto.prontuario = null;
    }

    if(usuario.organismo_id == 20){
      updateProntuarioDto.num_alc_2 = updateDto.numero_cambio;
      updateProntuarioDto.prontuario = null;
    }

    if(usuario.organismo_id == 21){
      updateProntuarioDto.num_alc_1 = updateDto.numero_cambio;
      updateProntuarioDto.prontuario = null;
    }

    try{
      const respuesta = await this.internoRepository.update(id_interno, updateProntuarioDto);
      if((await respuesta).affected == 0){
        await this.findOne(id_interno);
      } 
      return respuesta;
    }
    catch(error){
      
      this.handleDBErrors(error); 
    }   
    
  }

  async updateXCodigo(codigox: string, updateDto: UpdateInternoDto) {
    try{
      const respuesta = await this.internoRepository.update({codigo:codigox}, updateDto);
      if((await respuesta).affected == 0){
        await this.findXCodigo(codigox);
      } 
      return respuesta;
    }
    catch(error){
      
      this.handleDBErrors(error); 
    }       
  }

  remove(id: number) {
    return `This action removes a #${id} ciudadano`;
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

  //COMPARAR Y OBTENER DIFERENCIAS ENTRE OBJETOS
  private getReadableDifferences<T>(obj1: T, obj2: T): string {
    let result = "";

    for (const key in obj1) {
      if (Object.prototype.hasOwnProperty.call(obj1, key)) {
        const value1 = obj1[key];
        const value2 = obj2[key];
  
        if (value1 !== value2) {
          result += `${key} cambió de '${value1}' a '${value2}'; `;
        }
      }
    }

    return result.trim();
  }
}
