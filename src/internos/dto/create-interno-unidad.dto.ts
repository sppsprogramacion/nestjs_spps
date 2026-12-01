import { Transform } from "class-transformer";
import { IsDateString, IsDecimal, IsInt, IsOptional, Length } from "class-validator";


export class CreateInternoUnidadDto {
    
    codigo: string;

    @IsInt({message: "El dni debe ser un número entero."})
    dni: number;

    @IsInt({message: "El prontuario/numero alcaidia, debe ser un número entero."})
    prontuario: number;

    num_alc_1: number;

    num_alc_2: number;

    num_alc_3: number;

    @Length(1,300,{message: "El apellido debe tener entre $constraint1 y $constraint2 caracteres."})
    apellido: string;

    @Length(1,300,{message: "El nombre debe tener entre $constraint1 y $constraint2 caracteres."})
    nombre: string;

    @Transform(({ value }) => value === '' ? undefined : value)
    @IsOptional()
    @Length(1,200,{message: "alias debe tener entre $constraint1 y $constraint2 caracteres."})
    alias: string;

    @IsInt({message: "sexo_id debe ser un número entero"})
    sexo_id: number;    
    
    @IsDecimal({ decimal_digits: '1,2' },{ message: 'talla debe ser un decimal con 1 o 2 decimales' })
    talla: string;
    
    @Length(1,10,{message: "ojos_color_id debe tener entre $constraint1 y $constraint2 caracteres."})
    ojos_color_id: string;
    
    @Length(1,10,{message: "ojos_tamanio_id debe tener entre $constraint1 y $constraint2 caracteres."})
    ojos_tamanio_id: string;
   
    @Length(1,10,{message: "nariz_tamanio_id debe tener entre $constraint1 y $constraint2 caracteres."})
    nariz_tamanio_id: string;
    
    @Length(1,10,{message: "nariz_forma_id debe tener entre $constraint1 y $constraint2 caracteres."})
    nariz_forma_id: string;
    
    @Length(1,10,{message: "pelo_tipo_id debe tener entre $constraint1 y $constraint2 caracteres."})
    pelo_tipo_id: string;
    
    @Length(1,10,{message: "pelo_color_id debe tener entre $constraint1 y $constraint2 caracteres."})
    pelo_color_id: string;

    @Length(1,10,{message: "piel_id debe tener entre $constraint1 y $constraint2 caracteres."})
    piel_id: string;

    marcas_corporales: string;

    @Length(1,10,{message: "nacionalidad_id debe tener entre $constraint1 y $constraint2 caracteres."})
    nacionalidad_id: string;
        
    @Length(1,10,{message: "provincia_nacimiento_id debe tener entre $constraint1 y $constraint2 caracteres."})
    provincia_nacimiento_id: string;
    
    @IsInt({message: "departamento_nacimiento_id debe ser un número entero"})
    departamento_nacimiento_id: number;

    @Length(1,100,{message: "ciudad debe tener entre $constraint1 y $constraint2 caracteres."})
    ciudad: string;
    
    @IsDateString()
    @Transform(({ value }) => value.split('T')[0])
    fecha_nacimiento: Date;
        
    @IsInt({message: "estado_civil_id debe ser un número entero"})
    estado_civil_id: number;
    
    @IsInt({message: "nivel_educacion_id debe ser un número entero"})
    nivel_educacion_id: string;

    @IsInt({message: "religion_id debe ser un número entero"})
    religion_id: string;

    @IsInt({message: "ocupacion_id debe ser un número entero"})
    ocupacion_id: string;
    
    @Length(1,100,{message: "profesion debe tener entre $constraint1 y $constraint2 caracteres."})
    profesion: string;    

    @Transform(({ value }) => value === '' ? undefined : value)
    @IsOptional()
    @Length(1,200,{message: "padre debe tener entre $constraint1 y $constraint2 caracteres."})
    padre: string;
    
    @Transform(({ value }) => value === '' ? undefined : value)
    @IsOptional()
    @Length(1,200,{message: "madre debe tener entre $constraint1 y $constraint2 caracteres."})
    madre: string;
    
    @Transform(({ value }) => value === '' ? undefined : value)
    @IsOptional()
    @Length(1,500,{message: "parientes debe tener entre $constraint1 y $constraint2 caracteres."})
    parientes: string;    
        
    

    organismo_id: number;
    
    foto: string;     

    fotoPI: string;
    
    fotoPD: string;
    
    fecha_carga: Date;
   
    usuario_carga_id: number;

    organismo_carga_id: number;
}
