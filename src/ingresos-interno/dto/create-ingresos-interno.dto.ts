import { Transform } from "class-transformer";
import { IsDateString, IsInt, IsOptional, IsString, Length, MaxLength } from "class-validator";


export class CreateIngresosInternoDto {

    id_ingreso_interno: number;
    
    @IsInt({message: "interno_id debe ser un número entero."})
    interno_id: number;

    @IsDateString()
    @Transform(({ value }) => value.split('T')[0])
    fecha_primer_ingreso: Date;

    @IsInt({message: "organismo_externo_id debe ser un número entero."})
    organismo_externo_id: number;

    @Transform(({ value }) => value === '' ? undefined : value)
    @IsOptional()
    @Length(1,200,{message: "obs_organismo_externo debe tener entre $constraint1 y $constraint2 caracteres."})
    obs_organismo_externo: string;
    
    @IsInt({message: "organismo_procedencia_id debe ser un número entero."})
    organismo_procedencia_id: number;    

    @Transform(({ value }) => value === '' ? undefined : value)
    @IsOptional()
    @Length(1,200,{message: "obs_organismo_procedencia debe tener entre $constraint1 y $constraint2 caracteres."})
    obs_organismo_procedencia: string;
    
    organismo_alojamiento_id: number;
    
    @IsDateString()
    @Transform(({ value }) => value.split('T')[0])
    fecha_alojamiento: Date;
   
    @Length(1,10,{message: "estado_procesal_id debe tener entre $constraint1 y $constraint2 caracteres."})
    estado_procesal_id: string;

    @Length(1,10,{message: "jurisdiccion_id debe tener entre $constraint1 y $constraint2 caracteres."})
    jurisdiccion_id: string;

    @Length(1,10,{message: "otra_jurisdiccion_id debe tener entre $constraint1 y $constraint2 caracteres."})
    otra_jurisdiccion_id: string;
        
    @IsInt({message: "reingreso_id debe ser un número entero."})
    reingreso_id: number;
    
    @IsInt({message: "numero_reingreso debe ser un número entero."})
    numero_reingreso: number;
   
    @IsOptional()
    @IsString()
    @MaxLength(50, {message: "prontuario_policial debe tener entre $constraint1 y $constraint2 caracteres."})
    prontuario_policial: string;
    
    @IsInt({message: "tipo_defensor_id debe ser un número entero."})
    tipo_defensor_id: number;

    @IsOptional()
    @IsString()
    @MaxLength(200, {message: "abogado debe tener entre $constraint1 y $constraint2 caracteres."})
    abogado: string;


    pabellon_id: number;
   
    celda: string;

    tiene_programa_puerta: boolean;

    situacion_provisoria_id: number;

    situacion_provisoria_detalle: string;

    trimestre_id: number;

    conducta_id: number;

    concepto_id: number;

    progresividad_id: number;

    fase_id: number;

    tiene_extramuro: boolean;

    tiene_granja: boolean;

    tiene_semilibertad: boolean;
    
    tiene_transitoria: boolean;    

    esta_liberado: boolean;
    
    fecha_egreso: Date;

    fecha_carga: Date;
    
    organismo_carga_id: number;
    
    usuario_carga_id: number;

    eliminado: boolean;
}
