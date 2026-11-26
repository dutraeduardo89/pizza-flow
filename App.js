import React from 'react';
import { StatusBar, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { OrderProvider } from './src/contexts/OrderContext';
import { colors as c, serif } from './src/theme/Theme';
import { Icon } from './src/components/UI';
import Balcao from './src/screens/Balcao';
import Cozinha from './src/screens/Cozinha';
import Expedicao from './src/screens/Expedicao';

const Tab = createBottomTabNavigator();
const icons = { Balcão: 'shopping-bag', Cozinha: 'clock', Expedição: 'truck' };
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: c.bg, primary: c.red } };

function Stations() {
  const { bottom } = useSafeAreaInsets();
  return <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: c.paper }}>
    <View style={{ borderBottomWidth: 1, borderColor: c.line }}>
      <View style={{ width: '100%', maxWidth: 1240, alignSelf: 'center', paddingHorizontal: 20, minHeight: 64,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <MaterialCommunityIcons name="pizza" size={32} color={c.red} />
          <Text style={{ fontFamily: serif, fontSize: 29, letterSpacing: -1.4, color: c.red, fontWeight: 'bold' }}>PizzaFlow</Text>
        </View>
        <View accessible={false} style={{ width: 72 }}>{[0, 1].map(row => <View key={row} style={{ flexDirection: 'row' }}>
          {Array.from({ length: 9 }, (_, i) => <View key={i} style={{ width: 8, height: 8, backgroundColor: (i + row) % 2 ? c.paper : c.red }} />)}</View>)}</View>
      </View>
    </View>
    <NavigationContainer theme={theme}>
      <Tab.Navigator screenOptions={({ route }) => ({
        headerShown: false, tabBarAccessibilityLabel: route.name, tabBarActiveTintColor: c.red, tabBarInactiveTintColor: c.muted,
        tabBarLabelStyle: { fontSize: 13, fontWeight: '700' }, tabBarItemStyle: { minHeight: 56 },
        tabBarStyle: { height: 64 + bottom, paddingBottom: bottom, backgroundColor: c.paper, borderTopColor: c.line },
        tabBarIcon: ({ color }) => <Icon name={icons[route.name]} color={color} />,
      })}>
        <Tab.Screen name="Balcão" component={Balcao} /><Tab.Screen name="Cozinha" component={Cozinha} /><Tab.Screen name="Expedição" component={Expedicao} />
      </Tab.Navigator>
    </NavigationContainer>
  </SafeAreaView>;
}
export default function App() {
  return <SafeAreaProvider><StatusBar barStyle="dark-content" /><OrderProvider><Stations /></OrderProvider></SafeAreaProvider>;
}
