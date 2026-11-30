import { Interno } from "src/internos/entities/interno.entity";
import { Organismo } from "src/organismos/entities/organismo.entity";
import { Usuario } from "src/usuario/entities/usuario.entity";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";


@Entity("bitacora_interno")
export class BitacoraInterno {

    @PrimaryGeneratedColumn()
    id_bitacora_interno: number;

    //INTERNO
    @Column({
        type: 'int',
        nullable: false
    })
    interno_id: number;

    @ManyToOne(type => Interno, {eager: true} )
    @JoinColumn({
        name: 'interno_id',
        referencedColumnName: 'id_interno'
    })
    interno: Interno;
    //FIN INTERNO
    
    @Column({
        type: 'varchar',
        length: 100,
        nullable: false,
    })
    motivo: string;

    @Column({
        type: 'varchar',
        length: 3000,
        nullable: false
    })
    datos_modificados: string;
    
    @Column({
        type: 'date',
        nullable: false
    })
    fecha_cambio: Date;

    //ORGANISMO
    @Column({
        type: 'int',
        nullable: false
    })
    organismo_id: number;

    @ManyToOne(type => Organismo, {eager: true} )
    @JoinColumn({
        name: 'organismo_id',
        referencedColumnName: 'id_organismo'
    })
    organismo: Organismo;
    //FIN ORGANISMO

    //USUARIO
    @Column({
        type: 'int',
        nullable: false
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
