import { Module } from '@nestjs/common';
import { ExpedientesIngresoService } from './expedientes-ingreso.service';
import { ExpedientesIngresoController } from './expedientes-ingreso.controller';

@Module({
  controllers: [ExpedientesIngresoController],
  providers: [ExpedientesIngresoService]
})
export class ExpedientesIngresoModule {}
