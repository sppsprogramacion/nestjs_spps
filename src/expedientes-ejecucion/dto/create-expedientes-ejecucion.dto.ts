import { Transform } from "class-transformer";
import { IsBoolean, IsDateString, IsInt, IsOptional, IsString, Length, MaxLength } from "class-validator";



export class CreateExpedienteEjecucionDto {
    
    id_expediente_ejecucion: number;
            
    @IsInt({message: "ingreso_interno_id debe ser un número entero."})
    ingreso_interno_id: number;

    @Length(1,100,{message: "numero_expediente debe tener entre $constraint1 y $constraint2 caracteres."})
    numero_expediente: string;
        
    @IsDateString()
    @Transform(({ value }) => value.split('T')[0])
    fecha_inicio_expediente: Date;

    @Length(1,10,{message: "juzgado_ejecucion_id debe tener entre $constraint1 y $constraint2 caracteres."})
    juzgado_ejecucion_id: string;

    @IsBoolean({message: "es_pena_unificada debe ser verdadero o falso"})
    es_pena_unificada: boolean;
    
    @IsInt({message: "pena_anios debe ser un número entero."})
    pena_total_anios: number;
    
    @IsInt({message: "pena_anios debe ser un número entero."})
    pena_total_meses: number;
    
    @IsInt({message: "pena_anios debe ser un número entero."})
    pena_total_dias: number;
   
    @IsDateString()
    @Transform(({ value }) => {
      if (typeof value !== 'string') return value;
      return value.split('T')[0];
    })
    fecha_cumple_pena: Date;
         
    pena_cumplida: boolean;
    
    @IsBoolean({message: "tiene_computo debe ser verdadero o falso"})
    es_principal: boolean; 

    legajo_destino_id: number; 
    
    @IsOptional()
    @IsString()
    @MaxLength(20, {message: "observaciones debe tener $constraint1 caracteres."})
    observaciones: string;
   
    obs_historial_causa: string;
  
    fecha_carga: Date;
   
    organismo_carga_id: number;
   
    usuario_carga_id: number;

    eliminado: boolean;
    

}
