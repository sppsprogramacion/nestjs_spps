import { Injectable } from '@nestjs/common';
import { CreateBitacoraInternoDto } from './dto/create-bitacora-interno.dto';
import { UpdateBitacoraInternoDto } from './dto/update-bitacora-interno.dto';

@Injectable()
export class BitacoraInternoService {
  create(createBitacoraInternoDto: CreateBitacoraInternoDto) {
    return 'This action adds a new bitacoraInterno';
  }

  findAll() {
    return `This action returns all bitacoraInterno`;
  }

  findOne(id: number) {
    return `This action returns a #${id} bitacoraInterno`;
  }

  update(id: number, updateBitacoraInternoDto: UpdateBitacoraInternoDto) {
    return `This action updates a #${id} bitacoraInterno`;
  }

  remove(id: number) {
    return `This action removes a #${id} bitacoraInterno`;
  }
}
