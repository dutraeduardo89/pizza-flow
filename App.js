import React, { useState } from 'react';
import { Pressable, StatusBar, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { OrderProvider, useOrders } from './src/contexts/OrderContext';
import { summarizeOrders } from './src/services/OrderService';
import { colors as c, serif } from './src/theme/Theme';
import { CheckeredMotif, Icon } from './src/components/UI';
import Balcao from './src/screens/Balcao';
import Cozinha from './src/screens/Cozinha';
import Expedicao from './src/screens/Expedicao';
import Cardapio from './src/screens/Cardapio';
import Historico from './src/screens/Historico';
import Login from './src/screens/Login';

const Tab = createBottomTabNavigator();
const icons = {
  Balcão: 'shopping-bag',
  Cozinha: 'clock',
  Expedição: 'truck',
  Cardápio: 'book-open',
  Histórico: 'rotate-ccw',
};

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: c.bg, primary: c.red },
};

function Stations() {
  const { bottom } = useSafeAreaInsets();
  const { orders, operator } = useOrders();
  const [showLogin, setShowLogin] = useState(false);

  if (showLogin) {
    return (
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1, backgroundColor: c.bg }}>
        <Login onClose={() => setShowLogin(false)} />
      </SafeAreaView>
    );
  }

  const summary = summarizeOrders(orders);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: c.paper }}>
      <View style={{ borderBottomWidth: 1, borderColor: c.line, backgroundColor: c.paper }}>
        <View
          style={{
            width: '100%',
            maxWidth: 1240,
            alignSelf: 'center',
            paddingHorizontal: 18,
            minHeight: 62,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <MaterialCommunityIcons name="pizza" size={30} color={c.red} />
            <View>
              <Text style={{ fontFamily: serif, fontSize: 26, letterSpacing: -1, color: c.red, fontWeight: 'bold', lineHeight: 28 }}>
                PizzaFlow
              </Text>
              <Text style={{ fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', color: c.muted, fontWeight: '700' }}>
                Forno & Comanda
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={operator ? `Operador ${operator}` : 'Acesso ao Balcão'}
              onPress={() => setShowLogin(true)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: 10,
                paddingVertical: 7,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: c.line,
                backgroundColor: c.bg,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Icon name="user" size={14} color={c.ink} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: c.ink }} numberOfLines={1}>
                {operator || 'Acesso'}
              </Text>
            </Pressable>
            <CheckeredMotif cols={9} rows={2} />
          </View>
        </View>
      </View>

      <NavigationContainer theme={theme}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarAccessibilityLabel: route.name,
            tabBarActiveTintColor: c.red,
            tabBarInactiveTintColor: c.muted,
            tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
            tabBarItemStyle: { minHeight: 54 },
            tabBarStyle: {
              height: 62 + bottom,
              paddingBottom: bottom,
              backgroundColor: c.paper,
              borderTopColor: c.line,
            },
            tabBarBadgeStyle: { backgroundColor: c.red, color: c.paper, fontSize: 11, fontWeight: '700' },
            tabBarIcon: ({ color }) => <Icon name={icons[route.name]} size={20} color={color} />,
          })}
        >
          <Tab.Screen name="Balcão" component={Balcao} />
          <Tab.Screen
            name="Cozinha"
            component={Cozinha}
            options={{ tabBarBadge: summary.kitchenCount > 0 ? summary.kitchenCount : undefined }}
          />
          <Tab.Screen
            name="Expedição"
            component={Expedicao}
            options={{ tabBarBadge: summary.readyCount > 0 ? summary.readyCount : undefined }}
          />
          <Tab.Screen name="Cardápio" component={Cardapio} />
          <Tab.Screen name="Histórico" component={Historico} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <OrderProvider>
        <Stations />
      </OrderProvider>
    </SafeAreaProvider>
  );
}
