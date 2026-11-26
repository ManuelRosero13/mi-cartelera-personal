import { colores } from '../tema';
import { Pressable, StyleSheet, Text, ActivityIndicator } from 'react-native';
export function Boton({
  titulo,
  onPress,
  ocupado = false,
  secundario = false,
}: {
  titulo: string;
  onPress: () => void;
  ocupado?: boolean;
  secundario?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: ocupado, busy: ocupado }}
      disabled={ocupado}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secundario && styles.secondary,
        (pressed || ocupado) && { opacity: 0.6 },
      ]}
    >
      {ocupado ? (
        <ActivityIndicator
          color={secundario ? colores.textoPrimario : colores.textoSobrePrimario}
        />
      ) : (
        <Text style={[styles.label, !secundario && styles.primaryLabel]}>{titulo}</Text>
      )}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    backgroundColor: colores.primario,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    marginTop: 14,
  },
  secondary: { backgroundColor: colores.entrada },
  label: { color: colores.textoPrimario, fontSize: 16, fontWeight: '600', textAlign: 'center' },
  primaryLabel: { color: colores.textoSobrePrimario },
});
