import { Module } from '@nestjs/common';
import { ExpedientesEjecucionService } from './expedientes-ejecucion.service';
import { ExpedientesEjecucionController } from './expedientes-ejecucion.controller';

@Module({
  controllers: [ExpedientesEjecucionController],
  providers: [ExpedientesEjecucionService]
})
export class ExpedientesEjecucionModule {}
