import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { createOrderRepository } from '../database/OrderRepository';
import { createClient } from '../api/client';
import { createOrderService } from '../services/OrderService';
import { Toast } from '../components/Toast';
import { Button, ui } from '../components/UI';
import { colors } from '../theme/Theme';

const service = createOrderService(createClient(createOrderRepository(AsyncStorage)));
const Context = createContext(null);
export const useOrders = () => useContext(Context);

export function OrderProvider({ children }) {
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const clear = useCallback(() => setNotice(null), []);
  const load = useCallback(async () => {
    setLoading(true);
    try { setState(await service.load()); }
    catch (e) { setNotice({ error: true, message: e.message }); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function save(work, message) {
    try {
      const snapshot = await work();
      setState(snapshot);
      setNotice({ message: message(snapshot) });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return true;
    } catch (e) { setNotice({ error: true, message: e.message }); return false; }
  }
  const create = draft => save(() => service.create(draft), s => 'Pedido ' + s.orders[s.orders.length - 1].id + ' enviado à cozinha.');
  const advance = (id, target) => save(() => service.advance(id, target), () => ({
    IN_PRODUCTION: 'Produção iniciada.', READY: 'Pedido pronto para expedição.', DISPATCHED: 'Pedido saiu para entrega.',
  })[target]);
  return <Context.Provider value={{ ...state, create, advance }}>
    {state ? children : <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, backgroundColor: colors.bg }}>
      {loading ? <ActivityIndicator accessibilityLabel="Carregando pedidos" color={colors.red} /> :
        <><Text style={ui.strong}>Não foi possível carregar os pedidos.</Text><Button title="Tentar novamente" onPress={load} /></>}
    </View>}
    <Toast notice={notice} clear={clear} />
  </Context.Provider>;
}
