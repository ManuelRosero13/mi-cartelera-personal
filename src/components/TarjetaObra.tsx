import { colores } from '../tema';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Obra, ConfiguracionImagenes } from '../types';
import { urlImagen } from '../services/tmdbService';
export function TarjetaObra({
  obra,
  config,
  onPress,
}: {
  obra: Obra;
  config: ConfiguracionImagenes | null;
  onPress: () => void;
}) {
  const [fallo, setFallo] = useState(false);
  const uri = urlImagen(obra.posterPath, config);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver detalle de ${obra.titulo}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
    >
      {uri && !fallo ? (
        <Image
          accessibilityLabel={`Póster de ${obra.titulo}`}
          source={{ uri }}
          style={styles.poster}
          onError={() => setFallo(true)}
        />
      ) : (
        <View style={[styles.poster, styles.placeholder]}>
          <Text style={styles.meta}>Sin póster</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.title}>{obra.titulo}</Text>
        <Text style={styles.meta}>
          {obra.tipo === 'movie' ? 'Película' : 'Serie'} · {obra.anio || 'Año no disponible'}
        </Text>
      </View>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colores.tarjeta,
    borderRadius: 14,
    padding: 12,
    gap: 14,
    marginBottom: 12,
  },
  poster: { width: 74, height: 111, borderRadius: 8 },
  placeholder: { backgroundColor: colores.entrada, justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1, justifyContent: 'center', gap: 10 },
  title: { color: colores.textoPrimario, fontSize: 18, fontWeight: '600' },
  meta: { color: colores.textoSecundario, fontSize: 14, textAlign: 'left' },
});
