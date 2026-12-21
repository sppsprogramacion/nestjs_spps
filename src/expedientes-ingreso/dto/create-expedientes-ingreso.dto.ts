import { Transform } from "class-transformer";
import { IsDateString, IsInt, IsOptional, IsString, Length, MaxLength } from "class-validator";


export class CreateExpedienteIngresoDto {

    id_expediente_ejecucion: number;
        
    @IsInt({message: "ingreso_interno_id debe ser un número entero."})
    ingreso_interno_id: number;

    @Length(1,100,{message: "causa debe tener entre $constraint1 y $constraint2 caracteres."})
    expediente: string;
        
    @IsDateString()
    @Transform(({ value }) => value.split('T')[0])
    fecha_expediente: Date;
    
    @IsOptional()
    @IsString()
    @MaxLength(1500, {message: "obs_expediente debe tener $constraint1 caracteres."})
    obs_expediente: string;
       
    obs_historial_causa: string;
    
    fecha_carga: Date;

    organismo_carga_id: number;

    usuario_id: number;
}
