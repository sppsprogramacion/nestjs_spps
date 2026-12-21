import { Injectable } from '@nestjs/common';
import { CreateExpedienteEjecucionDto } from './dto/create-expedientes-ejecucion.dto';
import { UpdateExpedientesEjecucionDto } from './dto/update-expedientes-ejecucion.dto';

@Injectable()
export class ExpedientesEjecucionService {
  create(createExpedientesEjecucionDto: CreateExpedienteEjecucionDto) {
    return 'This action adds a new expedientesEjecucion';
  }

  findAll() {
    return `This action returns all expedientesEjecucion`;
  }

  findOne(id: number) {
    return `This action returns a #${id} expedientesEjecucion`;
  }

  update(id: number, updateExpedientesEjecucionDto: UpdateExpedientesEjecucionDto) {
    return `This action updates a #${id} expedientesEjecucion`;
  }

  remove(id: number) {
    return `This action removes a #${id} expedientesEjecucion`;
  }
}
