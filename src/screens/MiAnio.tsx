import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useCartelera } from '../context/CarteleraContext';
import { aniosDisponibles, resumenAnual, type ResumenAnual } from '../dominio/resumenAnual';
import type { EstadoPeticion, RutasTabs } from '../types';
import { Boton } from '../components/Boton';
import { colores, espacios, radios, tamanos } from '../tema';

const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

export function MiAnio() {
  const {
    lista,
    prepararResumenAnual,
    sinConexion: sinConexionActual,
    revisionMiLista,
  } = useCartelera();
  const navegacion = useNavigation<BottomTabNavigationProp<RutasTabs>>();
  const ahora = new Date();
  const anioActual = ahora.getFullYear();
  const zonaHoraria = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const [anio, setAnio] = useState(anioActual);
  const [estado, setEstado] = useState<EstadoPeticion<ResumenAnual>>({ tipo: 'cargando' });
  const [resumenSinConexion, setResumenSinConexion] = useState(false);
  const [progreso, setProgreso] = useState({ procesadas: 0, total: 0 });
  const [intento, setIntento] = useState(0);
  const prepararRef = useRef(prepararResumenAnual);
  prepararRef.current = prepararResumenAnual;

  const anios = useMemo(
    () =>
      lista.tipo === 'exito'
        ? aniosDisponibles(lista.datos, anioActual, zonaHoraria)
        : [anioActual],
    [lista, anioActual, zonaHoraria],
  );
  const disponibilidadCopia = sinConexionActual
    ? `${lista.tipo}:${lista.tipo === 'exito' ? lista.datos.length : 0}`
    : 'en-linea';

  useEffect(() => {
    let activa = true;
    setEstado({ tipo: 'cargando' });
    setProgreso({ procesadas: 0, total: 0 });
    void prepararRef
      .current(anio, zonaHoraria, (valor) => {
        if (activa) setProgreso(valor);
      })
      .then((resultado) => {
        if (!activa) return;
        setResumenSinConexion(resultado.sinConexion);
        setEstado({ tipo: 'exito', datos: resumenAnual(resultado.items, anio, zonaHoraria) });
      })
      .catch((fallo: unknown) => {
        if (!activa) return;
        setEstado({
          tipo: 'error',
          mensaje: fallo instanceof Error ? fallo.message : 'No se pudo preparar tu resumen anual.',
        });
      });
    return () => {
      activa = false;
    };
  }, [anio, intento, zonaHoraria, disponibilidadCopia, revisionMiLista]);

  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>ARCHIVO PERSONAL / CICLO ANUAL</Text>
        <Text style={styles.title}>Mi año en cine</Text>
        <View style={styles.yearPicker}>
          <Text style={styles.label}>SELECCIONAR AÑO</Text>
          <View style={styles.years}>
            {anios.map((valor) => (
              <Pressable
                key={valor}
                accessibilityRole="button"
                accessibilityLabel={`Ver resumen de ${valor}`}
                accessibilityState={{ selected: anio === valor }}
                onPress={() => setAnio(valor)}
                style={[styles.yearButton, anio === valor && styles.yearSelected]}
              >
                <Text style={[styles.yearText, anio === valor && styles.yearTextSelected]}>
                  {valor}
                </Text>
              </Pressable>
            ))}
          </View>
          {anios.length === 1 && (
            <Text style={styles.yearHint}>
              Por ahora solo está disponible {anios[0]}. Los años anteriores aparecerán si tienes
              obras vistas registradas en ellos.
            </Text>
          )}
        </View>

        {resumenSinConexion && (
          <View style={styles.offline}>
            <Text style={styles.noticeTitle}>MODO SIN CONEXIÓN</Text>
            <Text style={styles.notice}>
              Mostramos el resumen con la última copia guardada. Los datos de TMDB no se
              actualizarán hasta reconectar.
            </Text>
          </View>
        )}
        {estado.tipo === 'cargando' && (
          <View style={styles.messageBox}>
            <ActivityIndicator color={colores.primario} />
            <Text style={styles.body}>Preparando el resumen…</Text>
            {progreso.total > 0 && (
              <Text style={styles.technical}>
                TMDB · {progreso.procesadas}/{progreso.total} OBRAS
              </Text>
            )}
          </View>
        )}
        {estado.tipo === 'error' && (
          <View style={styles.messageBox}>
            <Text accessibilityRole="alert" style={styles.body}>
              {estado.mensaje}
            </Text>
            <Boton titulo="Reintentar" onPress={() => setIntento((valor) => valor + 1)} />
          </View>
        )}
        {estado.tipo === 'exito' && (
          <ResumenPanel resumen={estado.datos} irALista={() => navegacion.navigate('MiLista')} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ResumenPanel({ resumen, irALista }: { resumen: ResumenAnual; irALista: () => void }) {
  const maximo = Math.max(1, ...resumen.obrasPorMes);
  return (
    <View>
      {resumen.obrasFechaPendiente > 0 && (
        <View style={styles.warning}>
          <Text style={styles.noticeTitle}>FECHA PENDIENTE · {resumen.obrasFechaPendiente}</Text>
          <Text style={styles.notice}>
            Hay obras vistas sin fecha registrada. No se incluyen en los totales por año.
          </Text>
        </View>
      )}
      {resumen.obrasSinDatos > 0 && (
        <View style={styles.warning}>
          <Text style={styles.noticeTitle}>DATOS POR COMPLETAR · {resumen.obrasSinDatos}</Text>
          <Text style={styles.notice}>
            Algunas obras no tienen género, duración o dirección disponible en TMDB.
          </Text>
        </View>
      )}
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>OBRAS TERMINADAS</Text>
        <Text style={styles.heroNumber}>{String(resumen.totalObras).padStart(2, '0')}</Text>
        <Text style={styles.heroMeta}>
          {resumen.peliculas} PELÍCULAS <Text style={styles.separator}>/</Text> {resumen.series}{' '}
          SERIES
        </Text>
      </View>

      {resumen.totalObras === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.sectionTitle}>Aún no hay registros para este año</Text>
          <Text style={styles.body}>
            Marca una película o serie como Vista y elige cuándo la terminaste para verla aquí.
          </Text>
          <Boton titulo="Ir a Mi lista" onPress={irALista} />
        </View>
      ) : (
        <>
          <View style={styles.panel}>
            <Text style={styles.sectionTitle}>ACTIVIDAD MENSUAL</Text>
            <View accessibilityLabel="Obras vistas por mes" style={styles.chart}>
              {resumen.obrasPorMes.map((cantidad, indice) => (
                <View key={MESES[indice]} style={styles.monthColumn}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: cantidad ? `${Math.max(8, (cantidad / maximo) * 100)}%` : 3,
                          opacity: cantidad ? 1 : 0.35,
                        },
                      ]}
                    />
                    <Text style={styles.barValue}>{cantidad || ''}</Text>
                  </View>
                  <Text
                    style={[
                      styles.monthLabel,
                      resumen.mesTop === indice ? styles.activeMonth : undefined,
                    ]}
                  >
                    {MESES[indice]}
                  </Text>
                </View>
              ))}
            </View>
            {resumen.mesTop !== null && (
              <Text style={styles.panelFoot}>PICO DE ACTIVIDAD · {MESES[resumen.mesTop]}</Text>
            )}
          </View>
          <View style={styles.metrics}>
            <Metric
              label="TIEMPO EN PANTALLA"
              value={`${resumen.horas} h`}
              detail={
                resumen.peliculasSinDuracion
                  ? `${resumen.peliculasSinDuracion} película(s) sin duración`
                  : 'Según duraciones disponibles'
              }
            />
            <Metric
              label="GÉNERO MÁS VISTO"
              value={resumen.generoTop?.nombre ?? 'Sin datos'}
              detail={
                resumen.generoTop
                  ? `${resumen.generoTop.obras} obras`
                  : 'TMDB no proporcionó géneros'
              }
            />
          </View>
          <View style={styles.panel}>
            <Text style={styles.sectionTitle}>HALLAZGOS DEL AÑO</Text>
            <View style={styles.finding}>
              <Text style={styles.findingLabel}>DIRECTOR MÁS VISTO</Text>
              <Text style={styles.findingValue}>
                {resumen.directorTop?.nombre ?? 'Sin datos de dirección'}
              </Text>
              {resumen.directorTop && (
                <Text style={styles.muted}>{resumen.directorTop.obras} películas</Text>
              )}
            </View>
            {resumen.destacada ? (
              <View style={styles.featured}>
                <Text style={styles.findingLabel}>TU OBRA MEJOR CALIFICADA</Text>
                <Text style={styles.findingValue}>{resumen.destacada.titulo}</Text>
                <Text style={styles.rating}>★ {resumen.destacada.calificacionPersonal}/5</Text>
              </View>
            ) : (
              <Text style={styles.body}>Aún no has calificado obras de este año.</Text>
            )}
          </View>
        </>
      )}
      <Text style={styles.footer}>
        RESUMEN LOCAL · {resumen.anio} · TZ{' '}
        {Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'}
      </Text>
    </View>
  );
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.findingLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.muted}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colores.superficie },
  content: { padding: espacios.medio, paddingBottom: espacios.amplio },
  kicker: { color: colores.primario, fontFamily: 'monospace', fontSize: 11, letterSpacing: 1.5 },
  title: {
    color: colores.textoPrimario,
    fontSize: 30,
    fontWeight: '800',
    marginTop: espacios.pequeno,
    marginBottom: espacios.seccion,
  },
  yearPicker: {
    backgroundColor: colores.tarjeta,
    borderColor: colores.borde,
    borderWidth: 1,
    borderRadius: radios.panel,
    padding: espacios.medio,
    marginBottom: espacios.medio,
  },
  label: { color: colores.textoSecundario, fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  years: {
    flexDirection: 'row',
    gap: espacios.pequeno,
    marginTop: espacios.pequeno,
    flexWrap: 'wrap',
  },
  yearButton: {
    minHeight: tamanos.toqueMinimo,
    minWidth: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radios.control,
    backgroundColor: colores.entrada,
    paddingHorizontal: espacios.medio,
  },
  yearSelected: { backgroundColor: colores.primario },
  yearText: { color: colores.textoPrimario, fontSize: 16, fontFamily: 'monospace' },
  yearTextSelected: { color: colores.textoSobrePrimario, fontWeight: '800' },
  yearHint: {
    color: colores.textoSecundario,
    fontSize: 14,
    lineHeight: 19,
    marginTop: espacios.pequeno,
  },
  offline: {
    borderWidth: 1,
    borderColor: colores.advertencia,
    borderRadius: radios.tarjeta,
    backgroundColor: colores.fondoAdvertencia,
    padding: espacios.medio,
    marginBottom: espacios.medio,
  },
  warning: {
    borderLeftWidth: 3,
    borderColor: colores.advertencia,
    backgroundColor: colores.fondoAdvertencia,
    padding: espacios.medio,
    marginBottom: espacios.pequeno,
  },
  noticeTitle: {
    color: colores.advertencia,
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  notice: {
    color: colores.textoPrimario,
    fontSize: 14,
    lineHeight: 20,
    marginTop: espacios.pequeno,
  },
  messageBox: {
    minHeight: 120,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colores.tarjeta,
    borderRadius: radios.panel,
    padding: espacios.medio,
    gap: espacios.pequeno,
  },
  body: {
    color: colores.textoSecundario,
    fontSize: 15,
    lineHeight: 22,
    marginTop: espacios.pequeno,
  },
  technical: { color: colores.primario, fontFamily: 'monospace', fontSize: 11 },
  hero: {
    backgroundColor: colores.primarioContenedor,
    borderColor: colores.primario,
    borderWidth: 1,
    borderRadius: radios.panel,
    padding: espacios.seccion,
    marginBottom: espacios.medio,
  },
  heroLabel: {
    color: colores.textoContenedorPrimario,
    fontSize: 12,
    fontFamily: 'monospace',
    letterSpacing: 1.2,
  },
  heroNumber: { color: colores.primario, fontSize: 74, fontWeight: '900', lineHeight: 82 },
  heroMeta: {
    color: colores.textoPrimario,
    fontFamily: 'monospace',
    fontSize: 12,
    letterSpacing: 0.6,
  },
  separator: { color: colores.primario },
  empty: {
    backgroundColor: colores.tarjeta,
    borderColor: colores.borde,
    borderWidth: 1,
    borderRadius: radios.panel,
    padding: espacios.medio,
    marginBottom: espacios.medio,
  },
  sectionTitle: {
    color: colores.textoPrimario,
    fontSize: 15,
    fontFamily: 'monospace',
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  panel: {
    backgroundColor: colores.tarjeta,
    borderColor: colores.borde,
    borderWidth: 1,
    borderRadius: radios.panel,
    padding: espacios.medio,
    marginBottom: espacios.medio,
  },
  chart: {
    height: 148,
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    gap: 3,
    marginTop: espacios.medio,
  },
  monthColumn: { flex: 1, alignItems: 'center' },
  barTrack: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    position: 'relative',
    borderBottomWidth: 1,
    borderColor: colores.borde,
  },
  bar: {
    width: '64%',
    minHeight: 3,
    backgroundColor: colores.primario,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  barValue: {
    position: 'absolute',
    top: 0,
    color: colores.textoContenedorPrimario,
    fontSize: 10,
    fontFamily: 'monospace',
  },
  monthLabel: {
    color: colores.textoSecundario,
    fontSize: 9,
    fontFamily: 'monospace',
    marginTop: espacios.pequeno,
  },
  activeMonth: { color: colores.primario, fontWeight: '900' },
  panelFoot: {
    color: colores.primario,
    fontFamily: 'monospace',
    fontSize: 10,
    marginTop: espacios.medio,
  },
  metrics: { flexDirection: 'row', gap: espacios.pequeno, marginBottom: espacios.medio },
  metric: {
    flex: 1,
    minHeight: 116,
    backgroundColor: colores.tarjeta,
    borderColor: colores.borde,
    borderWidth: 1,
    borderRadius: radios.tarjeta,
    padding: espacios.medio,
  },
  finding: { paddingVertical: espacios.medio, borderBottomWidth: 1, borderColor: colores.borde },
  findingLabel: {
    color: colores.textoSecundario,
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  findingValue: {
    color: colores.textoPrimario,
    fontSize: 18,
    fontWeight: '700',
    marginTop: espacios.pequeno,
  },
  metricValue: {
    color: colores.primario,
    fontSize: 24,
    fontWeight: '800',
    marginTop: espacios.pequeno,
  },
  muted: { color: colores.textoSecundario, fontSize: 12, marginTop: espacios.pequeno },
  featured: { paddingTop: espacios.medio },
  rating: { color: colores.primario, fontSize: 16, fontWeight: '800', marginTop: espacios.pequeno },
  footer: {
    color: colores.textoSecundario,
    fontSize: 10,
    fontFamily: 'monospace',
    textAlign: 'center',
    marginTop: espacios.pequeno,
    letterSpacing: 0.3,
  },
});
