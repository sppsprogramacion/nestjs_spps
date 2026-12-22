import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";

import { IngresoInterno } from "src/ingresos-interno/entities/ingresos-interno.entity";
import { Juzgado } from "src/juzgados/entities/juzgado.entity";
import { Organismo } from "src/organismos/entities/organismo.entity";
import { Usuario } from "src/usuario/entities/usuario.entity";
import { Causa } from "src/causas/entities/causa.entity";


@Entity('expedientes_ejecucion')
export class ExpedientesEjecucion {

    @PrimaryGeneratedColumn()
    id_expediente_ejecucion: number;

    // INGRESO INTERNO
    @Column({
        type: 'int',
        nullable: false
    })
    ingreso_interno_id: number;

    @ManyToOne(() => IngresoInterno)
    @JoinColumn({
        name: 'ingreso_interno_id',
        referencedColumnName: 'id_ingreso_interno'
    })
    ingreso_interno: IngresoInterno;
    // FIN INGRESO INTERNO

    // DATOS DEL EXPEDIENTE JUDICIAL
    @Column({
        type: 'varchar',
        length: 100,
        nullable: false
    })
    numero_expediente: string;

    @Column({
        type: 'date',
        nullable: true
    })
    fecha_inicio_expediente: Date;

    // JUZGADO DE EJECUCIÓN Y DETENIDOS
    @Column({
        type: 'varchar',
        length: 10,
        nullable: false,
        default: '0SINESP'
    })
    juzgado_ejecucion_id: string;

    @ManyToOne(() => Juzgado, { eager: true })
    @JoinColumn({
        name: 'juzgado_ejecucion_id',
        referencedColumnName: 'id_juzgado'
    })
    juzgado_ejecucion: Juzgado;
    // FIN JUZGADO DE EJECUCIÓN

    // PENA Y CÓMPUTO VIGENTE (Individual o Unificada)
    @Column({
        type: 'boolean',
        default: false
    })
    es_pena_unificada: boolean;
    
    @Column({
        type: 'int',
        nullable: false,
        default: 0
    })
    pena_total_anios: number;

    @Column({
        type: 'int',
        nullable: false,
        default: 0
    })
    pena_total_meses: number;

    @Column({
        type: 'int',
        nullable: false,
        default: 0
    })
    pena_total_dias: number;

    @Column({
        type: 'date',
        nullable: true
    })
    fecha_cumple_pena: Date;

    // CONTROL DE VIGENCIA Y UNIFICACIÓN ENTRE LEGAJOS
    @Column({
        type: 'boolean',
        default: true
    })
    vigente: boolean; // False si fue acumulado a otro legajo mayor o finalizado

    @Column({
        type: 'boolean',
        default: true
    })
    es_principal: boolean; // True para el legajo que define el cómputo actual

    @Column({
        type: 'int',
        nullable: true
    })
    expediente_destino_id: number; // ID del legajo que absorbió a este (si vigente = false por acumulación)

    @ManyToOne(() => Organismo, { eager: true })
    @JoinColumn({
        name: 'organismo_carga_id',
        referencedColumnName: 'id_organismo'
    })
    expediente_destino: ExpedientesEjecucion;

    // OBSERVACIONES E HISTORIAL
    @Column({
        type: 'varchar',
        length: 1500,
        nullable: true
    })
    observaciones: string;

    @Column({
        type: 'varchar',
        length: 1500,
        nullable: true
    })
    obs_historial_causa: string;

    // AUDITORÍA
    @Column({
        type: 'date',
        nullable: false
    })
    fecha_carga: Date;

    // ORGANISMO CARGA
    @Column({
        type: 'int',
        nullable: false,
        default: 1
    })
    organismo_carga_id: number;

    @ManyToOne(() => Organismo, { eager: true })
    @JoinColumn({
        name: 'organismo_carga_id',
        referencedColumnName: 'id_organismo'
    })
    organismo_carga: Organismo;
    // FIN ORGANISMO CARGA

    // USUARIO CARGA
    @Column({
        type: 'int',
        nullable: false,
        default: 2
    })
    usuario_carga_id: number;

    @ManyToOne(() => Usuario, { eager: true })
    @JoinColumn({
        name: 'usuario_carga_id',
        referencedColumnName: 'id_usuario'
    })
    usuario_carga: Usuario;
    // FIN USUARIO CARGA

    @Column({
        type: 'boolean',
        default: false
    })
    eliminado: boolean;

    // RELACIÓN INVERSA CON CAUSAS
    @OneToMany(() => Causa, causa => causa.expediente_ejecucion)
    causas: Causa[];

    // MÉTODO HELPER PARA ARMAR LA CARÁTULA DE DELITOS EN FICHA / REPORTES
    obtenerCaratulaDelitos(): string {
        if (!this.causas || this.causas.length === 0) {
            return 'SIN CAUSAS VINCULADAS';
        }

        const causasActivas = [...this.causas]
            .filter(c => c.vigente && !c.eliminado)
            .sort((a, b) => Number(b.es_principal) - Number(a.es_principal));

        if (causasActivas.length === 0) {
            return 'SIN CAUSAS VIGENTES';
        }

        const descripcion = causasActivas
            .map(c => c.causa.trim())
            .join(' - ');

        return this.es_pena_unificada
            ? `${descripcion} (PENA UNIFICADA)`
            : descripcion;
    }
}
