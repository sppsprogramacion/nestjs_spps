import { Controller, Get, Post, Body, Patch, Param, Delete, Put, Query, ParseIntPipe } from '@nestjs/common';

import { ExpedientesIngresoService } from './expedientes-ingreso.service';
import { UpdateExpedientesIngresoDto } from './dto/update-expedientes-ingreso.dto';
import { Auth, GetUser } from 'src/auth/decorators';
import { ValidRoles } from 'src/auth/interfaces';
import { CreateCausaDto } from 'src/causas/dto/create-causa.dto';
import { Usuario } from 'src/usuario/entities/usuario.entity';
import { CreateExpedienteIngresoDto } from './dto/create-expedientes-ingreso.dto';

@Controller('expedientes-ingreso')
export class ExpedientesIngresoController {
  constructor(private readonly expedientesIngresoService: ExpedientesIngresoService) {}

  @Post()
  @Auth(ValidRoles.judicialOperador, ValidRoles.judicialAdmin)
  create(
    @GetUser("usuario") user: Usuario, //decorador  personalizado obtiene Usuario de la ruta donde esta autenticado
    @Body() data: CreateExpedienteIngresoDto
  ) {
        
    return this.expedientesIngresoService.create(data, user);
  }  

  //AGREGAR CAUSA
  @Put('agregar-causa')
  @Auth(ValidRoles.judicialOperador, ValidRoles.judicialAdmin)
  updateAgregarCausa(
    @GetUser("usuario") user: Usuario, //decorador  personalizado obtiene Usuario de la ruta donde esta autenticado
    @Query('id_expediente', ParseIntPipe) id_expediente: string ,
    @Query('id_causa', ParseIntPipe) id_causa: string
  ) {
    
    return this.expedientesIngresoService.agregarCausa(+id_expediente, +id_causa, user);
  }
  //FIN AGREGAR CAUSA.................................
  
  //QUITAR CAUSA
  @Put('agregar-causa')
  @Auth(ValidRoles.judicialOperador, ValidRoles.judicialAdmin)
  updateQuitarCausa(
    @GetUser("usuario") user: Usuario, //decorador  personalizado obtiene Usuario de la ruta donde esta autenticado
    @Query('id_expediente', ParseIntPipe) id_expediente: string ,
    @Query('id_causa', ParseIntPipe) id_causa: string
  ) {
    
    return this.expedientesIngresoService.agregarCausa(+id_expediente, +id_causa, user);
  }
  //FIN QUITAR CAUSA.................................
  

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.expedientesIngresoService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateExpedientesIngresoDto: UpdateExpedientesIngresoDto) {
    return this.expedientesIngresoService.update(+id, updateExpedientesIngresoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.expedientesIngresoService.remove(+id);
  }
}
