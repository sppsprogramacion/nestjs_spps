import { PartialType } from '@nestjs/mapped-types';
import { CreateExpedienteEjecucionDto } from './create-expedientes-ejecucion.dto';

export class UpdateExpedientesEjecucionDto extends PartialType(CreateExpedienteEjecucionDto) {}
