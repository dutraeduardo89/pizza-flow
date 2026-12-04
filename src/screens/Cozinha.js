import React, { useRef, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useOrders } from '../contexts/OrderContext';
import { useTimer } from '../hooks/useTimer';
import { kitchenQueue } from '../services/OrderService';
import { formatTime, money } from '../utils/format';
import { colors as c, serif } from '../theme/Theme';
import { Button, ConfirmModal, EmptyState, Heading, Icon, KpiCard, Pill, StatusTag, ui } from '../components/UI';

function KitchenTicket({ order, onAdvance, onRequestCancel }) {
  const minutes = useTimer(order.createdAt);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const registered = order.status === 'REGISTERED';
  const late = minutes > 15;

  async function act() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await onAdvance(order.id, registered ? 'IN_PRODUCTION' : 'READY');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <View style={[ui.box, late && { borderColor: c.red, borderWidth: 2 }]}>
      <View style={ui.between}>
        <Text style={{ fontFamily: serif, fontSize: 22, fontWeight: 'bold', color: c.ink }}>{order.id}</Text>
        <StatusTag label={registered ? 'Na fila' : 'Em produção'} tone={registered ? 'neutral' : 'red'} />
      </View>

      <View style={ui.row}>
        <Icon name="clock" size={15} color={late ? c.red : c.muted} />
        <Text style={[ui.muted, late && { color: c.red, fontWeight: '700' }]}>
          Registrado às {formatTime(order.createdAt)} · {minutes} min{late ? ' · Atrasado' : ''}
        </Text>
      </View>

      {!!order.customerName && <Text style={ui.label}>Cliente: {order.customerName}</Text>}

      <View style={{ borderTopWidth: 1, borderColor: c.line, paddingTop: 12, gap: 6 }}>
        {order.items.map(item => (
          <View key={item.productId} style={ui.between}>
            <Text style={ui.strong}>
              {item.quantity} × {item.name}
            </Text>
            <Text style={ui.muted}>{money(item.price * item.quantity)}</Text>
          </View>
        ))}
      </View>

      {!!order.notes && (
        <View style={{ padding: 10, backgroundColor: c.bg, borderLeftWidth: 3, borderLeftColor: c.red, borderRadius: 4 }}>
          <Text style={{ fontSize: 13.5, color: c.ink }}>Obs.: {order.notes}</Text>
        </View>
      )}

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button
          title={registered ? 'Iniciar produção' : 'Marcar como pronto'}
          icon={registered ? 'play' : 'check'}
          variant="green"
          busy={busy}
          style={{ flex: 1 }}
          onPress={act}
        />
        <Button
          title="Cancelar"
          icon="x"
          variant="dangerGhost"
          compact
          disabled={busy}
          onPress={() => onRequestCancel(order.id)}
        />
      </View>
    </View>
  );
}

export default function Cozinha() {
  const { orders, advance, cancel } = useOrders();
  const [filter, setFilter] = useState('ALL');
  const [cancelTarget, setCancelTarget] = useState(null);

  const queue = kitchenQueue(orders);
  const waitingCount = queue.filter(o => o.status === 'REGISTERED').length;
  const inProdCount = queue.filter(o => o.status === 'IN_PRODUCTION').length;
  const lateCount = queue.filter(o => Math.floor((Date.now() - o.createdAt) / 60000) > 15).length;

  const data = queue.filter(o => (filter === 'ALL' ? true : o.status === filter));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <FlatList
        data={data}
        keyExtractor={item => item.id}
        contentContainerStyle={[ui.page, { maxWidth: 880 }]}
        ListHeaderComponent={
          <View style={{ gap: 16 }}>
            <Heading
              title="Cozinha"
              subtitle="Produção em ordem de chegada (FIFO). Pedidos acima de 15 min são destacados."
            />
            <View style={ui.kpiStrip}>
              <KpiCard label="Na fila" value={String(waitingCount)} />
              <KpiCard label="Em produção" value={String(inProdCount)} />
              <KpiCard label="Atrasados (>15m)" value={String(lateCount)} tone={lateCount > 0 ? 'red' : 'ink'} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Pill label={`Todos (${queue.length})`} active={filter === 'ALL'} onPress={() => setFilter('ALL')} />
              <Pill label={`Na fila (${waitingCount})`} active={filter === 'REGISTERED'} onPress={() => setFilter('REGISTERED')} />
              <Pill
                label={`Em produção (${inProdCount})`}
                active={filter === 'IN_PRODUCTION'}
                onPress={() => setFilter('IN_PRODUCTION')}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            iconName="clock"
            title="Fila vazia"
            subtitle="Os pedidos enviados pelo balcão aparecem aqui por ordem de chegada."
          />
        }
        renderItem={({ item }) => (
          <KitchenTicket order={item} onAdvance={advance} onRequestCancel={setCancelTarget} />
        )}
      />

      <ConfirmModal
        visible={!!cancelTarget}
        title={`Cancelar pedido ${cancelTarget || ''}?`}
        message="O pedido sairá da fila da cozinha e ficará registrado como cancelado no histórico."
        confirmLabel="Cancelar pedido"
        danger
        onCancel={() => setCancelTarget(null)}
        onConfirm={async () => {
          const id = cancelTarget;
          setCancelTarget(null);
          if (id) await cancel(id);
        }}
      />
    </View>
  );
}
