import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { createOrderRepository, loadDraftCart, saveDraftCart } from '../database/OrderRepository';
import { adjustCart, createOrderService } from '../services/OrderService';
import { Toast } from '../components/Toast';
import { Button, ui } from '../components/UI';
import { colors } from '../theme/Theme';

const repository = createOrderRepository(AsyncStorage);
const service = createOrderService(repository);
const Context = createContext(null);
export const useOrders = () => useContext(Context);

function pruneUnavailableCart(cart, products) {
  const next = {};
  for (const [id, qty] of Object.entries(cart || {})) {
    const product = products.find(p => p.id === id);
    if (product && product.stock && Number.isSafeInteger(qty) && qty >= 1 && qty <= 20) {
      next[id] = qty;
    }
  }
  return next;
}

export function OrderProvider({ children }) {
  const [state, setState] = useState(null);
  const [cart, setCart] = useState({});
  const [operator, setOperator] = useState('');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const clear = useCallback(() => setNotice(null), []);
  const notify = useCallback((message, error = false) => {
    setNotice({ message, error });
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [loaded, savedCart] = await Promise.all([service.load(), loadDraftCart(AsyncStorage)]);
      setState(loaded);
      const cleanedCart = pruneUnavailableCart(savedCart, loaded.products);
      setCart(cleanedCart);
      if (Object.keys(cleanedCart).length !== Object.keys(savedCart).length) {
        saveDraftCart(cleanedCart, AsyncStorage);
      }
      if (service.consumeRecoveryFlag()) {
        setNotice({ error: true, message: 'Dados locais corrompidos foram restaurados com segurança.' });
      }
    } catch (e) {
      setNotice({ error: true, message: e.message || 'Erro ao carregar dados.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const adjustCartItem = useCallback((product, delta) => {
    if (!product) return;
    setCart(current => {
      const next = adjustCart(current, product, delta);
      saveDraftCart(next, AsyncStorage);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({});
    saveDraftCart({}, AsyncStorage);
  }, []);

  async function runMutation(work, messageBuilder) {
    try {
      const snapshot = await work();
      setState(snapshot);
      setCart(current => {
        const pruned = pruneUnavailableCart(current, snapshot.products);
        saveDraftCart(pruned, AsyncStorage);
        return pruned;
      });
      setNotice({ message: messageBuilder(snapshot) });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return snapshot;
    } catch (e) {
      setNotice({ error: true, message: e.message || 'Não foi possível concluir a operação.' });
      return null;
    }
  }

  const create = async draft => {
    const snapshot = await runMutation(
      () => service.create(draft),
      s => `Pedido ${s.orders[s.orders.length - 1].id} enviado à cozinha.`
    );
    if (snapshot) clearCart();
    return !!snapshot;
  };

  const advance = async (id, target) => {
    const labels = {
      IN_PRODUCTION: `Pedido ${id} em produção.`,
      READY: `Pedido ${id} pronto para expedição.`,
      DISPATCHED: `Pedido ${id} despachado para entrega.`,
    };
    return !!(await runMutation(() => service.advance(id, target), () => labels[target] || 'Pedido atualizado.'));
  };

  const cancel = async id =>
    !!(await runMutation(() => service.cancel(id), () => `Pedido ${id} cancelado.`));

  const saveProduct = async (productInput, editingId = null) =>
    !!(await runMutation(
      () => service.saveProduct(productInput, editingId),
      () => (editingId ? 'Item atualizado no cardápio.' : 'Novo item adicionado ao cardápio.')
    ));

  const toggleProductStock = async productId =>
    !!(await runMutation(() => service.toggleProductStock(productId), () => 'Disponibilidade atualizada.'));

  const deleteProduct = async productId =>
    !!(await runMutation(() => service.deleteProduct(productId), () => 'Item removido do cardápio.'));

  const clearHistory = async () =>
    !!(await runMutation(() => service.clearHistory(), () => 'Histórico limpo.'));

  return (
    <Context.Provider
      value={{
        ...(state || { products: [], orders: [] }),
        cart,
        operator,
        setOperator,
        adjustCartItem,
        clearCart,
        create,
        advance,
        cancel,
        saveProduct,
        toggleProductStock,
        deleteProduct,
        clearHistory,
        notify,
      }}
    >
      {state ? (
        children
      ) : (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, backgroundColor: colors.bg, padding: 24 }}>
          {loading ? (
            <ActivityIndicator accessibilityLabel="Carregando pedidos" color={colors.red} size="large" />
          ) : (
            <>
              <Text style={ui.strong}>Não foi possível carregar os pedidos.</Text>
              <Button title="Tentar novamente" onPress={load} />
            </>
          )}
        </View>
      )}
      <Toast notice={notice} clear={clear} />
    </Context.Provider>
  );
}
