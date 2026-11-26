import { colores } from '../tema';
import { Pressable, StyleSheet, Text, View } from 'react-native';
export function Selector<T extends string>({
  opciones,
  valor,
  cambiar,
  disabled = false,
}: {
  opciones: { valor: T; etiqueta: string }[];
  valor: T;
  cambiar: (valor: T) => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.row}>
      {opciones.map((opcion) => (
        <Pressable
          key={opcion.valor}
          accessibilityRole="button"
          accessibilityState={{ selected: valor === opcion.valor, disabled }}
          disabled={disabled}
          onPress={() => cambiar(opcion.valor)}
          style={[
            styles.button,
            valor === opcion.valor && styles.selected,
            disabled && { opacity: 0.5 },
          ]}
        >
          <Text style={[styles.text, valor === opcion.valor && styles.selectedText]}>
            {opcion.etiqueta}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 },
  button: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colores.entrada,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  selected: { backgroundColor: colores.primario, borderColor: colores.primario },
  text: { color: colores.textoPrimario, fontSize: 15 },
  selectedText: { color: colores.textoSobrePrimario, fontWeight: '700' },
});
