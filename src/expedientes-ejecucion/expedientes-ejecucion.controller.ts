import { Controller, Get, Post, Body, Patch, Param, Delete, Put, Query, ParseIntPipe, NotFoundException } from '@nestjs/common';
import { ExpedientesEjecucionService } from './expedientes-ejecucion.service';
import { UpdateExpedientesEjecucionDto } from './dto/update-expedientes-ejecucion.dto';
import { Auth, GetUser } from 'src/auth/decorators';
import { ValidRoles } from 'src/auth/interfaces';
import { Usuario } from 'src/usuario/entities/usuario.entity';
import { CreateExpedienteEjecucionDto } from './dto/create-expedientes-ejecucion.dto';

@Controller('expedientes-ejecucion')
export class ExpedientesEjecucionController {
  constructor(private readonly expedientesEjecucionService: ExpedientesEjecucionService) {}

  @Post()
  @Auth(ValidRoles.judicialOperador, ValidRoles.judicialAdmin)
  create(
    @GetUser("usuario") user: Usuario, //decorador  personalizado obtiene Usuario de la ruta donde esta autenticado
    @Body() data: CreateExpedienteEjecucionDto
  ) {
        
    return this.expedientesEjecucionService.create(data, user);
  }  

  //LISTA  XID INGRESO
  @Get('lista-xingreso')  
  @Auth(ValidRoles.judicialOperador, ValidRoles.judicialAdmin)
  async findXIngreso(
    @GetUser("usuario") user: Usuario, //decorador  personalizado obtiene Usuario de la ruta donde esta autenticado
    @Query('id_ingreso', ParseIntPipe) id_ingreso: string
    
  ) {    
    
    return this.expedientesEjecucionService.listaXIngreso(+id_ingreso);
  }
  //FIN LISTA  XID INGRESO....................................................

  //LISTA  XID EXPEDIENTE
  @Get('lista-causas-xexpediente')  
  @Auth(ValidRoles.judicialOperador, ValidRoles.judicialAdmin)
  async listaCausasXExpediente(
    @GetUser("usuario") user: Usuario, //decorador  personalizado obtiene Usuario de la ruta donde esta autenticado
    @Query('id_expediente', ParseIntPipe) id_expediente: string
    
  ) {    
    
    return this.expedientesEjecucionService.listaCausasXExpediente(+id_expediente);
  }
  //FIN LISTA CAUSAS XID EXPEDIENTE....................................................

  //BUSCAR  XID EXPEDIENTE
    @Get('buscar-xexpediente')  
    @Auth(ValidRoles.judicialOperador, ValidRoles.judicialAdmin)
    async findXCausa(
      @GetUser("usuario") user: Usuario, //decorador  personalizado obtiene Usuario de la ruta donde esta autenticado
      @Query('id_expediente', ParseIntPipe) id_expediente: string
      
    ) {    
        
      return this.expedientesEjecucionService.findOne(+id_expediente);
    }
    //FIN BUSCAR  XID EXPEDIENTE....................................................
  
    @Get(':id')
    @Auth(ValidRoles.judicialOperador, ValidRoles.judicialAdmin)
    findOne(@Param('id') id: string) {
      return this.expedientesEjecucionService.findOne(+id);
    }
  
    //PARA RUTA NO DEFINIDA
    @Get('*')
    rutasNoDefinidas() {
      throw new NotFoundException('No se encontró la ruta especificada. Verifique si la ruta es correcta');
    }
    //FIN PARA RUTA NO DEFINIDA...............................
    

  //AGREGAR CAUSA
  @Put('agregar-causa')
  @Auth(ValidRoles.judicialOperador, ValidRoles.judicialAdmin)
  updateAgregarCausa(
    @GetUser("usuario") user: Usuario, //decorador  personalizado obtiene Usuario de la ruta donde esta autenticado
    @Query('id_expediente', ParseIntPipe) id_expediente: string ,
    @Query('id_causa', ParseIntPipe) id_causa: string
  ) {
    
    return this.expedientesEjecucionService.agregarCausa(+id_expediente, +id_causa, user);
  }
  //FIN AGREGAR CAUSA.................................
  
  //QUITAR CAUSA
  @Put('quitar-causa')
  @Auth(ValidRoles.judicialOperador, ValidRoles.judicialAdmin)
  updateQuitarCausa(
    @GetUser("usuario") user: Usuario, //decorador  personalizado obtiene Usuario de la ruta donde esta autenticado
    @Query('id_expediente', ParseIntPipe) id_expediente: string ,
    @Query('id_causa', ParseIntPipe) id_causa: string
  ) {
    
    return this.expedientesEjecucionService.agregarCausa(+id_expediente, +id_causa, user);
  }
  //FIN QUITAR CAUSA.................................

  
  //EDITAR EXPEDIENTE
  @Put(':id')
  @Auth(ValidRoles.judicialOperador, ValidRoles.judicialAdmin)
  update(
    @GetUser("usuario") user: Usuario, //decorador  personalizado obtiene Usuario de la ruta donde esta autenticado
    @Param('id', ParseIntPipe) id: string, 
    @Body() dataDto: UpdateExpedientesEjecucionDto
  ) {
    
    return this.expedientesEjecucionService.update(+id, dataDto, user);
  }
  //FIN EDITAR EXPEDIENTE............................................
  //......................................................................  

}
