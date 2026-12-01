import { PartialType } from '@nestjs/mapped-types';
import { CreateInternoDto } from './create-interno.dto';
import { CreateInternoUnidadDto } from './create-interno-unidad.dto';

export class UpdateInternoDto extends PartialType(CreateInternoUnidadDto) {}
