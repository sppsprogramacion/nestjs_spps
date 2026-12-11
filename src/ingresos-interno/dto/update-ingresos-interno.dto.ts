import { PartialType } from '@nestjs/mapped-types';
import { CreateIngresosInternoDto } from './create-ingresos-interno.dto';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class UpdateIngresosInternoDto extends PartialType(CreateIngresosInternoDto) {

    @IsOptional()
    @IsString()
    @MaxLength(200, {message: "expediente_juicio debe tener entre $constraint1 y $constraint2 caracteres."})
    expediente_juicio: string;
}
