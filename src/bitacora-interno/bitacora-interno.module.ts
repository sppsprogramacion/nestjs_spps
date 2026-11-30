import { Module } from '@nestjs/common';
import { BitacoraInternoService } from './bitacora-interno.service';
import { BitacoraInternoController } from './bitacora-interno.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BitacoraInterno } from './entities/bitacora-interno.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BitacoraInterno
    ])
  ],
  controllers: [BitacoraInternoController],
  providers: [BitacoraInternoService]
})
export class BitacoraInternoModule {}
