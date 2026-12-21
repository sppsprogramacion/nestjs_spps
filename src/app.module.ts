import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { typeOrmConfigAsync } from './config/env.config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CiudadanosModule } from './ciudadanos/ciudadanos.module';
import { SexoModule } from './sexo/sexo.module';
import { AuthModule } from './auth/auth.module';
import { UsuarioModule } from './usuario/usuario.module';
import { RolesModule } from './roles/roles.module';
import { EstadoCivilModule } from './estado-civil/estado-civil.module';
import { PaisesModule } from './paises/paises.module';
import { ProvinciasModule } from './provincias/provincias.module';
import { DepartamentosModule } from './departamentos/departamentos.module';
import { MunicipioModule } from './municipio/municipio.module';
import { NacionalidadesModule } from './nacionalidades/nacionalidades.module';
import { SistemasModule } from './sistemas/sistemas.module';
import { OrganismosUsuarioModule } from './organismos-usuario/organismos-usuario.module';
import { OrganismosModule } from './organismos/organismos.module';
import { ProhibicionesVisitaModule } from './prohibiciones-visita/prohibiciones-visita.module';
import { BitacoraProhibicionesVisitaModule } from './bitacora-prohibiciones-visita/bitacora-prohibiciones-visita.module';
import { InternosModule } from './internos/internos.module';
import { VisitasInternosModule } from './visitas-internos/visitas-internos.module';
import { ParentescosModule } from './parentescos/parentescos.module';
import { UsuariosRolModule } from './usuarios-rol/usuarios-rol.module';
import { NovedadesCiudadanoModule } from './novedades-ciudadano/novedades-ciudadano.module';
import { BitacoraCiudadanoModule } from './bitacora-ciudadano/bitacora-ciudadano.module';
import { DomiciliosCiudadanoModule } from './domicilios-ciudadano/domicilios-ciudadano.module';
import { TiposAtencionModule } from './tipos_atencion/tipos_atencion.module';
import { TiposAccesoModule } from './tipos_acceso/tipos_acceso.module';
import { OrganismosDestinoModule } from './organismos_destino/organismos_destino.module';
import { SectoresDestinoModule } from './sectores_destino/sectores_destino.module';
import { MotivosAtencionModule } from './motivos_atencion/motivos_atencion.module';
import { RegistroDiarioModule } from './registro-diario/registro-diario.module';
import { CategoriasCiudadanoModule } from './categorias-ciudadano/categorias-ciudadano.module';
import { CiudadanosCategoriasModule } from './ciudadanos-categorias/ciudadanos-categorias.module';
import { AbogadosInternoModule } from './abogados-interno/abogados-interno.module';
import { TiposDefensorModule } from './tipos-defensor/tipos-defensor.module';
import { DriveImagenesModule } from './drive-imagenes/drive-imagenes.module';
import { MenoresACargoModule } from './menores_a_cargo/menores_a_cargo.module';
import { ExcepcionesIngresoVisitaModule } from './excepciones-ingreso-visita/excepciones-ingreso-visita.module';
import { ProhibicionesAnticipadasModule } from './prohibiciones-anticipadas/prohibiciones-anticipadas.module';
import { BitacoraProhibicionesAnticipadasModule } from './bitacora-prohibiciones-anticipadas/bitacora-prohibiciones-anticipadas.module';
import { OjosColorModule } from './ojos_color/ojos_color.module';
import { TamanioModule } from './tamanio/tamanio.module';
import { NarizFormaModule } from './nariz-forma/nariz-forma.module';
import { PeloTipoModule } from './pelo-tipo/pelo-tipo.module';
import { PeloColorModule } from './pelo-color/pelo-color.module';
import { PielModule } from './piel/piel.module';
import { ParentescosMenoresModule } from './parentescos-menores/parentescos-menores.module';
import { ZonaResidenciaModule } from './zona-residencia/zona-residencia.module';
import { ListasGeneralesTablasModule } from './listas-generales-tablas/listas-generales-tablas.module';
import { OrganismosExternosModule } from './organismos-externos/organismos-externos.module';
import { JurisdiccionModule } from './jurisdiccion/jurisdiccion.module';
import { EstadoProcesalModule } from './estado-procesal/estado-procesal.module';
import { ReingresoModule } from './reingreso/reingreso.module';
import { IngresosInternoModule } from './ingresos-interno/ingresos-interno.module';
import { TrasladosInternoModule } from './traslados-interno/traslados-interno.module';
import { EntradasSalidasModule } from './entradas-salidas/entradas-salidas.module';
import { CausasModule } from './causas/causas.module';
import { PrisionReclusionModule } from './prision-reclusion/prision-reclusion.module';
import { TipoDelitoModule } from './tipo-delito/tipo-delito.module';
import { JuzgadosModule } from './juzgados/juzgados.module';
import { ReincidenciaModule } from './reincidencia/reincidencia.module';
import { HistorialProcesalModule } from './historial-procesal/historial-procesal.module';
import { TiposHistorialPocesalModule } from './tipos-historial-pocesal/tipos-historial-pocesal.module';
import { NivelesEducacionModule } from './niveles-educacion/niveles-educacion.module';
import { ReligionesModule } from './religiones/religiones.module';
import { OcupacionesModule } from './ocupaciones/ocupaciones.module';
import { DomiciliosInternoModule } from './domicilios-interno/domicilios-interno.module';
import { PabellonesModule } from './pabellones/pabellones.module';
import { SituacionProvisoriaModule } from './situacion-provisoria/situacion-provisoria.module';
import { TrimestresModule } from './trimestres/trimestres.module';
import { ConductaModule } from './conducta/conducta.module';
import { ConceptoModule } from './concepto/concepto.module';
import { ProgresividadModule } from './progresividad/progresividad.module';
import { FasesModule } from './fases/fases.module';
import { MotivosEgresoModule } from './motivos-egreso/motivos-egreso.module';
import { DedosHuellaModule } from './dedos_huella/dedos_huella.module';
import { HuellasModule } from './huellas/huellas.module';
import { HuellasCambiosModule } from './huellas-cambios/huellas-cambios.module';
import { BiometriaVersionModule } from './biometria_version/biometria_version.module';
import { RequisitosVisitaModule } from './requisitos-visita/requisitos-visita.module';
import { ParentescosMenoresPrincipalesModule } from './parentescos_menores_principales/parentescos_menores_principales.module';
import { BitacoraInternoModule } from './bitacora-interno/bitacora-interno.module';
import { ExpedientesIngresoModule } from './expedientes-ingreso/expedientes-ingreso.module';
import { ExpedientesEjecucionModule } from './expedientes-ejecucion/expedientes-ejecucion.module';


@Module({
  imports: [
    //Para reconocer variables de entorno
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    //accede a la configuracion de ConfigService en el archivo env.config.ts en la carpeta config 
    //para usar las variables de entorno usando typeOrmConfigAsync
    TypeOrmModule.forRootAsync(typeOrmConfigAsync),
    
    AuthModule,
    CiudadanosModule, 
    SexoModule,
    UsuarioModule,
    RolesModule,
    EstadoCivilModule,
    PaisesModule,
    ProvinciasModule,
    DepartamentosModule,
    MunicipioModule,
    NacionalidadesModule,
    SistemasModule,
    OrganismosUsuarioModule,
    OrganismosModule,
    ProhibicionesVisitaModule,
    BitacoraProhibicionesVisitaModule,
    InternosModule,
    VisitasInternosModule,
    ParentescosModule,
    UsuariosRolModule,
    NovedadesCiudadanoModule,
    BitacoraCiudadanoModule,
    DomiciliosCiudadanoModule,
    TiposAtencionModule,
    TiposAccesoModule,
    OrganismosDestinoModule,
    SectoresDestinoModule,
    MotivosAtencionModule,
    RegistroDiarioModule,
    CategoriasCiudadanoModule,
    CiudadanosCategoriasModule,
    AbogadosInternoModule,
    TiposDefensorModule,
    DriveImagenesModule,
    MenoresACargoModule,
    ExcepcionesIngresoVisitaModule,
    ProhibicionesAnticipadasModule,
    BitacoraProhibicionesAnticipadasModule,
    OjosColorModule,
    TamanioModule,
    NarizFormaModule,
    PeloTipoModule,
    PeloColorModule,
    PielModule,
    ParentescosMenoresModule,
    ZonaResidenciaModule,
    ListasGeneralesTablasModule,
    OrganismosExternosModule,
    JurisdiccionModule,
    EstadoProcesalModule,
    ReingresoModule,
    IngresosInternoModule,
    TrasladosInternoModule,
    EntradasSalidasModule,
    CausasModule,
    PrisionReclusionModule,
    TipoDelitoModule,
    JuzgadosModule,
    ReincidenciaModule,
    HistorialProcesalModule,
    TiposHistorialPocesalModule,
    NivelesEducacionModule,
    ReligionesModule,
    OcupacionesModule,
    DomiciliosInternoModule,
    PabellonesModule,
    SituacionProvisoriaModule,
    TrimestresModule,
    ConductaModule,
    ConceptoModule,
    ProgresividadModule,
    FasesModule,
    MotivosEgresoModule,
    DedosHuellaModule,
    HuellasModule,
    HuellasCambiosModule,
    BiometriaVersionModule,
    RequisitosVisitaModule,
    ParentescosMenoresPrincipalesModule,
    BitacoraInternoModule,
    ExpedientesIngresoModule,
    ExpedientesEjecucionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
