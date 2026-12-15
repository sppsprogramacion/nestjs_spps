import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ExpedientesIngresoService } from './expedientes-ingreso.service';
import { CreateExpedientesIngresoDto } from './dto/create-expedientes-ingreso.dto';
import { UpdateExpedientesIngresoDto } from './dto/update-expedientes-ingreso.dto';

@Controller('expedientes-ingreso')
export class ExpedientesIngresoController {
  constructor(private readonly expedientesIngresoService: ExpedientesIngresoService) {}

  @Post()
  create(@Body() createExpedientesIngresoDto: CreateExpedientesIngresoDto) {
    return this.expedientesIngresoService.create(createExpedientesIngresoDto);
  }

  @Get()
  findAll() {
    return this.expedientesIngresoService.findAll();
  }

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
