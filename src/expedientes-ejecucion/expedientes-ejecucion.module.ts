import { Module } from '@nestjs/common';
import { ExpedientesEjecucionService } from './expedientes-ejecucion.service';
import { ExpedientesEjecucionController } from './expedientes-ejecucion.controller';
import { AuthModule } from 'src/auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpedientesEjecucion } from './entities/expedientes-ejecucion.entity';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      ExpedientesEjecucion,
    ])
  ],
  controllers: [ExpedientesEjecucionController],
  providers: [ExpedientesEjecucionService]
})
export class ExpedientesEjecucionModule {}
