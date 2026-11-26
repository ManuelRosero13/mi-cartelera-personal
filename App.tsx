import { colores, tamanos } from './src/tema';
import { EditarEntrada } from './src/screens/EditarEntrada';
import { MiLista } from './src/screens/MiLista';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CarteleraProvider, useCartelera } from './src/context/CarteleraContext';
import { Boton } from './src/components/Boton';
import { Login } from './src/screens/Login';
import { Acerca } from './src/screens/Acerca';
import { Buscar } from './src/screens/Buscar';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { RutasPila } from './src/types';
import { DetalleTmdb } from './src/screens/DetalleTmdb';
import { MiAnio } from './src/screens/MiAnio';
import type { RutasTabs } from './src/types';
const Stack = createNativeStackNavigator<RutasPila>();
const Tabs = createBottomTabNavigator<RutasTabs>();
function Pantallas() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colores.superficieBaja },
        headerTintColor: colores.textoPrimario,
        headerTitleStyle: { fontFamily: 'monospace', fontWeight: '700' },
        tabBarStyle: { backgroundColor: colores.superficieBaja, borderTopColor: colores.borde },
        tabBarActiveTintColor: colores.primario,
        tabBarInactiveTintColor: colores.textoSecundario,
        tabBarItemStyle: { minHeight: tamanos.toqueMinimo },
      }}
    >
      <Tabs.Screen
        name="Buscar"
        component={Buscar}
        options={{ tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 22 }}>⌕</Text> }}
      />
      <Tabs.Screen
        name="MiLista"
        component={MiLista}
        options={{
          title: 'Mi lista',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 22 }}>≡</Text>,
        }}
      />
      <Tabs.Screen
        name="MiAnio"
        component={MiAnio}
        options={{
          title: 'Mi año',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>▥</Text>,
        }}
      />
      <Tabs.Screen
        name="Acerca"
        component={Acerca}
        options={{
          title: 'Acerca de',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 22 }}>●</Text>,
        }}
      />
    </Tabs.Navigator>
  );
}
function Navegacion() {
  const { sesion, reintentar } = useCartelera();
  if (sesion.tipo === 'cargando')
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colores.primario} />
        <Text style={styles.text}>Recuperando tu sesión…</Text>
      </View>
    );
  if (sesion.tipo === 'error')
    return (
      <View style={styles.center}>
        <Text accessibilityRole="alert" style={styles.text}>
          {sesion.mensaje}
        </Text>
        <Boton titulo="Reintentar" onPress={reintentar} />
      </View>
    );
  const temaNavegacion = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: colores.primario,
      background: colores.superficie,
      card: colores.superficieBaja,
      text: colores.textoPrimario,
      border: colores.borde,
      notification: colores.advertencia,
    },
  };
  return (
    <NavigationContainer theme={temaNavegacion}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {sesion.usuario ? (
          <Stack.Group>
            <Stack.Screen name="Inicio" component={Pantallas} />
            <Stack.Screen
              name="Detalle"
              component={DetalleTmdb}
              options={{
                headerShown: true,
                title: 'Detalle',
                headerStyle: { backgroundColor: colores.superficieBaja },
                headerTintColor: colores.textoPrimario,
                headerTitleStyle: { fontFamily: 'monospace' },
              }}
            />
            <Stack.Screen
              name="Editar"
              component={EditarEntrada}
              options={{
                headerShown: true,
                title: 'Editar mi entrada',
                headerStyle: { backgroundColor: colores.superficieBaja },
                headerTintColor: colores.textoPrimario,
                headerTitleStyle: { fontFamily: 'monospace' },
              }}
            />
          </Stack.Group>
        ) : (
          <Stack.Screen name="Login" component={Login} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <CarteleraProvider>
        <StatusBar style="light" />
        <Navegacion />
      </CarteleraProvider>
    </SafeAreaProvider>
  );
}
const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: colores.superficie, justifyContent: 'center', padding: 28 },
  text: { color: colores.textoPrimario, marginTop: 16, fontSize: 17, textAlign: 'center' },
});
