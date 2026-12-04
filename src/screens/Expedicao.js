import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';
import { useOrders } from '../contexts/OrderContext';
import { readyQueue } from '../services/OrderService';
import { money } from '../utils/format';
import { colors as c, serif } from '../theme/Theme';
import { Button, ConfirmModal, EmptyState, Heading, Icon, StatusTag, ui } from '../components/UI';

export default function Expedicao() {
  const { orders, advance } = useOrders();
  const [query, setQuery] = useState('');
  const [dispatchTarget, setDispatchTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const lock = useRef(false);

  const ready = useMemo(() => readyQueue(orders), [orders]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ready;
    return ready.filter(o => `${o.id} ${o.customerName} ${o.address} ${o.phone}`.toLowerCase().includes(q));
  }, [ready, query]);

  async function dispatch(id) {
    if (lock.current) return;
    lock.current = true;
    setBusyId(id);
    try {
      await advance(id, 'DISPATCHED');
    } finally {
      lock.current = false;
      setBusyId(null);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={[ui.page, { maxWidth: 880 }]}
        ListHeaderComponent={
          <View style={{ gap: 14 }}>
            <Heading
              title="Expedição"
              subtitle="Confira endereço, telefone e itens antes de liberar a entrega."
              right={
                <Text style={ui.label}>
                  {ready.length} {ready.length === 1 ? 'pedido pronto' : 'pedidos prontos'}
                </Text>
              }
            />
            {ready.length > 0 && (
              <View style={{ position: 'relative', justifyContent: 'center' }}>
                <View style={{ position: 'absolute', left: 12, zIndex: 1 }}>
                  <Icon name="search" size={16} color={c.muted} />
                </View>
                <TextInput
                  accessibilityLabel="Buscar pedido pronto"
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Buscar por #pedido, cliente ou endereço..."
                  placeholderTextColor={c.muted}
                  style={[ui.input, { paddingLeft: 38 }]}
                />
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            iconName="truck"
            title={ready.length === 0 ? 'Nenhum pedido pronto' : 'Nenhum resultado na expedição'}
            subtitle={
              ready.length === 0
                ? 'Os pedidos finalizados na cozinha aparecem aqui para conferência e despacho.'
                : 'Limpe o campo de busca para visualizar todos os pedidos prontos.'
            }
          />
        }
        renderItem={({ item }) => (
          <View style={ui.box}>
            <View style={ui.between}>
              <Text style={{ fontFamily: serif, fontSize: 22, fontWeight: 'bold', color: c.ink }}>{item.id}</Text>
              <StatusTag label="Pronto" tone="green" />
            </View>

            <View style={{ backgroundColor: c.bg, borderRadius: 8, padding: 12, gap: 8 }}>
              {!!item.customerName && (
                <View style={ui.row}>
                  <Icon name="user" size={16} color={c.red} />
                  <Text style={ui.strong}>{item.customerName}</Text>
                </View>
              )}
              <View style={ui.row}>
                <Icon name="map-pin" size={16} color={c.red} />
                <Text style={[ui.strong, { flex: 1 }]}>{item.address}</Text>
              </View>
              <View style={ui.row}>
                <Icon name="phone" size={16} color={c.red} />
                <Text style={ui.strong}>{item.phone}</Text>
              </View>
            </View>

            <View style={{ borderTopWidth: 1, borderColor: c.line, paddingTop: 12, gap: 6 }}>
              {item.items.map(line => (
                <View key={line.productId} style={ui.between}>
                  <Text style={ui.strong}>
                    {line.quantity} × {line.name}
                  </Text>
                  <Text style={ui.muted}>{money(line.price * line.quantity)}</Text>
                </View>
              ))}
            </View>

            {!!item.notes && (
              <View style={{ padding: 10, backgroundColor: c.bg, borderLeftWidth: 3, borderLeftColor: c.red, borderRadius: 4 }}>
                <Text style={{ fontSize: 13.5, color: c.ink }}>Obs.: {item.notes}</Text>
              </View>
            )}

            <View style={ui.between}>
              <Text style={ui.strong}>Total do pedido</Text>
              <Text style={{ fontFamily: serif, fontSize: 20, fontWeight: 'bold', color: c.red }}>{money(item.total)}</Text>
            </View>

            <Button
              title="Despachar para entrega"
              icon="truck"
              variant="green"
              busy={busyId === item.id}
              onPress={() => setDispatchTarget(item.id)}
            />
          </View>
        )}
      />

      <ConfirmModal
        visible={!!dispatchTarget}
        title={`Despachar pedido ${dispatchTarget || ''}?`}
        message="Confirme que endereço, telefone e itens foram conferidos antes de liberar para entrega."
        confirmLabel="Liberar entrega"
        onCancel={() => setDispatchTarget(null)}
        onConfirm={async () => {
          const id = dispatchTarget;
          setDispatchTarget(null);
          if (id) await dispatch(id);
        }}
      />
    </View>
  );
}
