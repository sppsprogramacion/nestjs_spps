import { PartialType } from '@nestjs/mapped-types';
import { CreateExpedientesEjecucionDto } from './create-expedientes-ejecucion.dto';

export class UpdateExpedientesEjecucionDto extends PartialType(CreateExpedientesEjecucionDto) {}
