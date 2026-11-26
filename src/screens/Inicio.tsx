import { colores } from '../tema';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCartelera } from '../context/CarteleraContext';
import { Boton } from '../components/Boton';
import { mensajeAuth } from '../services/authValidation';
export function Inicio() {
  const { sesion, salir } = useCartelera();
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function cerrar() {
    setOcupado(true);
    setError(null);
    try {
      await salir();
    } catch (fallo: unknown) {
      setError(mensajeAuth(fallo));
    } finally {
      setOcupado(false);
    }
  }
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Tu cuenta</Text>
        <Text style={styles.text}>{sesion.tipo === 'exito' ? sesion.usuario?.email : ''}</Text>
        <Text style={styles.text}>
          Tu sesión queda guardada en este dispositivo. Explora películas y series desde la pestaña
          Buscar. Guarda tus favoritas desde la ficha y encuéntralas en Mi lista.
        </Text>
        {error && (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        )}
        <Boton
          titulo="Cerrar sesión"
          ocupado={ocupado}
          onPress={() => {
            void cerrar();
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colores.superficie },
  content: { flexGrow: 1, justifyContent: 'center', padding: 28 },
  title: { color: colores.textoPrimario, fontSize: 32, fontWeight: '800' },
  text: { color: colores.textoSecundario, fontSize: 17, lineHeight: 26, marginTop: 20 },
  error: { color: colores.peligro, marginTop: 16 },
});
