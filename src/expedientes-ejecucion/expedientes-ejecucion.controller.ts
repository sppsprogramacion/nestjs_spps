import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ExpedientesEjecucionService } from './expedientes-ejecucion.service';
import { CreateExpedientesEjecucionDto } from './dto/create-expedientes-ejecucion.dto';
import { UpdateExpedientesEjecucionDto } from './dto/update-expedientes-ejecucion.dto';

@Controller('expedientes-ejecucion')
export class ExpedientesEjecucionController {
  constructor(private readonly expedientesEjecucionService: ExpedientesEjecucionService) {}

  @Post()
  create(@Body() createExpedientesEjecucionDto: CreateExpedientesEjecucionDto) {
    return this.expedientesEjecucionService.create(createExpedientesEjecucionDto);
  }

  @Get()
  findAll() {
    return this.expedientesEjecucionService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.expedientesEjecucionService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateExpedientesEjecucionDto: UpdateExpedientesEjecucionDto) {
    return this.expedientesEjecucionService.update(+id, updateExpedientesEjecucionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.expedientesEjecucionService.remove(+id);
  }
}
