import { PartialType } from '@nestjs/mapped-types';
import { CreateBitacoraInternoDto } from './create-bitacora-interno.dto';

export class UpdateBitacoraInternoDto extends PartialType(CreateBitacoraInternoDto) {}
