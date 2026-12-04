import React, { useMemo, useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';
import { useOrders } from '../contexts/OrderContext';
import { historyOrders, summarizeOrders } from '../services/OrderService';
import { formatTime, money } from '../utils/format';
import { colors as c, serif } from '../theme/Theme';
import { Button, ConfirmModal, EmptyState, Heading, Icon, KpiCard, Pill, StatusTag, ui } from '../components/UI';

export default function Historico() {
  const { orders, clearHistory } = useOrders();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [confirmClear, setConfirmClear] = useState(false);

  const summary = useMemo(() => summarizeOrders(orders), [orders]);
  const completed = useMemo(() => historyOrders(orders), [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return completed.filter(order => {
      if (statusFilter !== 'ALL' && order.status !== statusFilter) return false;
      if (q) {
        const hay = `${order.id} ${order.customerName} ${order.address} ${order.phone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [completed, statusFilter, query]);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={[ui.page, { maxWidth: 880 }]}
        ListHeaderComponent={
          <View style={{ gap: 14 }}>
            <Heading
              title="Histórico & Resumo"
              subtitle="Acompanhe pedidos despachados, cancelamentos e faturamento local."
              right={
                completed.length > 0 ? (
                  <Button
                    title="Limpar histórico"
                    icon="trash-2"
                    variant="dangerGhost"
                    compact
                    onPress={() => setConfirmClear(true)}
                  />
                ) : null
              }
            />

            <View style={ui.kpiStrip}>
              <KpiCard label="Despachados" value={String(summary.dispatchedCount)} tone="green" />
              <KpiCard label="Faturamento" value={money(summary.revenue)} tone="red" />
              <KpiCard label="Ticket médio" value={money(summary.averageTicket)} />
              <KpiCard label="Em andamento" value={String(summary.activeCount)} />
            </View>

            {completed.length > 0 && (
              <>
                <View style={{ position: 'relative', justifyContent: 'center' }}>
                  <View style={{ position: 'absolute', left: 12, zIndex: 1 }}>
                    <Icon name="search" size={16} color={c.muted} />
                  </View>
                  <TextInput
                    accessibilityLabel="Buscar no histórico"
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Buscar por #pedido, cliente ou endereço..."
                    placeholderTextColor={c.muted}
                    style={[ui.input, { paddingLeft: 38 }]}
                  />
                </View>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <Pill label="Todos" active={statusFilter === 'ALL'} onPress={() => setStatusFilter('ALL')} />
                  <Pill label="Despachados" active={statusFilter === 'DISPATCHED'} onPress={() => setStatusFilter('DISPATCHED')} />
                  <Pill label="Cancelados" active={statusFilter === 'CANCELLED'} onPress={() => setStatusFilter('CANCELLED')} />
                </View>
              </>
            )}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            iconName="rotate-ccw"
            title="Nenhum registro no histórico"
            subtitle="Pedidos despachados na expedição ou cancelados na cozinha aparecerão aqui."
          />
        }
        renderItem={({ item }) => (
          <View style={ui.box}>
            <View style={ui.between}>
              <Text style={{ fontFamily: serif, fontSize: 20, fontWeight: 'bold', color: c.ink }}>{item.id}</Text>
              <StatusTag
                label={item.status === 'DISPATCHED' ? 'Despachado' : 'Cancelado'}
                tone={item.status === 'DISPATCHED' ? 'green' : 'muted'}
              />
            </View>

            <View style={ui.row}>
              <Icon name="clock" size={14} color={c.muted} />
              <Text style={ui.muted}>
                Criado {formatTime(item.createdAt)} · Atualizado {formatTime(item.updatedAt)}
              </Text>
            </View>

            <View style={{ backgroundColor: c.bg, borderRadius: 8, padding: 10, gap: 4 }}>
              {!!item.customerName && <Text style={ui.strong}>{item.customerName}</Text>}
              <Text style={ui.muted}>{item.address}</Text>
              <Text style={ui.muted}>{item.phone}</Text>
            </View>

            <View style={{ borderTopWidth: 1, borderColor: c.line, paddingTop: 10, gap: 4 }}>
              {item.items.map(line => (
                <View key={line.productId} style={ui.between}>
                  <Text style={ui.strong}>
                    {line.quantity} × {line.name}
                  </Text>
                  <Text style={ui.muted}>{money(line.price * line.quantity)}</Text>
                </View>
              ))}
            </View>

            <View style={ui.between}>
              <Text style={ui.strong}>Total</Text>
              <Text style={{ fontSize: 17, fontWeight: '700', color: c.red }}>{money(item.total)}</Text>
            </View>
          </View>
        )}
      />

      <ConfirmModal
        visible={confirmClear}
        title="Limpar histórico de pedidos?"
        message="Todos os pedidos despachados e cancelados serão removidos. Pedidos na cozinha ou expedição serão mantidos."
        confirmLabel="Limpar histórico"
        danger
        onCancel={() => setConfirmClear(false)}
        onConfirm={async () => {
          setConfirmClear(false);
          await clearHistory();
        }}
      />
    </View>
  );
}
