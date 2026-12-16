import { Module } from '@nestjs/common';
import { ExpedientesIngresoService } from './expedientes-ingreso.service';
import { ExpedientesIngresoController } from './expedientes-ingreso.controller';
import { AuthModule } from 'src/auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpedientesIngreso } from './entities/expedientes-ingreso.entity';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      ExpedientesIngreso,
    ])
  ],
  controllers: [ExpedientesIngresoController],
  providers: [ExpedientesIngresoService]
})
export class ExpedientesIngresoModule {}
