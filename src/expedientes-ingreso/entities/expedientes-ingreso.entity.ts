import { IngresoInterno } from "src/ingresos-interno/entities/ingresos-interno.entity";
import { Organismo } from "src/organismos/entities/organismo.entity";
import { Usuario } from "src/usuario/entities/usuario.entity";
import { Column, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";


export class ExpedientesIngreso {

    @PrimaryGeneratedColumn()
    id_expediente_ingreso: number;

    //INGRESO
    @Column({
        type: 'int',
        nullable: false
    })
    ingreso_interno_id: number;

    @ManyToOne(type => IngresoInterno, {eager: true} )
    @JoinColumn({
        name: 'ingreso_interno_id',
        referencedColumnName: 'id_ingreso_interno'
    })
    ingreso_interno: IngresoInterno;
    //FIN INGRESO
    
    @Column({
        type: 'varchar',
        length: 100,
        nullable: false
    })
    expediente: string;

    @Column({
        type: 'date',
        nullable: false        
    })
    fecha_expediente: Date;
    
    @Column({
        type: 'varchar',
        length: 1500,
        nullable: true
    })
    obs_expediente: string;

    @Column({
        type: 'varchar',
        length: 1500,
        nullable: true
    })
    obs_historial_causa: string;

    @Column({
        type: 'date',
        nullable: false        
    })
    fecha_carga: Date;

    //ORGANISMO CARGA
    @Column({
        type: 'int',
        nullable: false,
        default: 1
    })
    organismo_carga_id: number;

    @ManyToOne(type => Organismo, {eager: true} )
    @JoinColumn({
        name: 'organismo_origen_id',
        referencedColumnName: 'id_organismo'
    })
    organismo_carga: Organismo;
    //FIN ORGANISMO CARGA

    //USUARIO
    @Column({
        type: 'int',
        nullable: false,
        default: 2
    })
    usuario_id: number;

    @ManyToOne(type => Usuario, {eager: true} )
    @JoinColumn({
        name: 'usuario_id',
        referencedColumnName: 'id_usuario'
    })
    usuario: Usuario;
    //FIN USUARIO    

}
