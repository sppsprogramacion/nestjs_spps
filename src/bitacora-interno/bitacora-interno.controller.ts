import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { BitacoraInternoService } from './bitacora-interno.service';
import { CreateBitacoraInternoDto } from './dto/create-bitacora-interno.dto';
import { UpdateBitacoraInternoDto } from './dto/update-bitacora-interno.dto';

@Controller('bitacora-interno')
export class BitacoraInternoController {
  constructor(private readonly bitacoraInternoService: BitacoraInternoService) {}

  @Post()
  create(@Body() createBitacoraInternoDto: CreateBitacoraInternoDto) {
    return this.bitacoraInternoService.create(createBitacoraInternoDto);
  }

  @Get()
  findAll() {
    return this.bitacoraInternoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bitacoraInternoService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBitacoraInternoDto: UpdateBitacoraInternoDto) {
    return this.bitacoraInternoService.update(+id, updateBitacoraInternoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.bitacoraInternoService.remove(+id);
  }
}
