import { PartialType } from '@nestjs/mapped-types';
import { CreateExpedientesIngresoDto } from './create-expedientes-ingreso.dto';

export class UpdateExpedientesIngresoDto extends PartialType(CreateExpedientesIngresoDto) {}
