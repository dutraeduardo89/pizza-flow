import React, { useRef, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useOrders } from '../contexts/OrderContext';
import { useTimer } from '../hooks/useTimer';
import { kitchenQueue } from '../services/OrderService';
import { money } from '../utils/format';
import { colors as c } from '../theme/Theme';
import { Button, Heading, Icon, ui } from './UI';

function Waiting({ minutes }) {
  return <View style={ui.row}><Icon name="clock" size={16} color={minutes > 15 ? c.red : c.muted} />
    <Text style={[ui.muted, minutes > 15 && { color: c.red }]}>Em espera há {minutes} min{minutes > 15 ? ' · Atrasado' : ''}</Text></View>;
}
function Ticket({ order, delivery, minutes }) {
  const { advance } = useOrders();
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const registered = order.status === 'REGISTERED';
  async function act() {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try { await advance(order.id, delivery ? 'DISPATCHED' : registered ? 'IN_PRODUCTION' : 'READY'); }
    finally { lock.current = false; setBusy(false); }
  }
  const title = delivery ? 'Despachar para entrega' : registered ? 'Iniciar produção' : 'Marcar como pronto';
  return <View style={[ui.box, !delivery && minutes > 15 && { borderColor: c.red, borderWidth: 2 }]}>
    <View style={ui.between}><Text style={ui.section}>{order.id}</Text><Text style={ui.label}>{delivery ? 'Pronto' : registered ? 'Na fila' : 'Em produção'}</Text></View>
    {!delivery && <Waiting minutes={minutes} />}
    {delivery && <><Text style={ui.label}>Dados de entrega</Text>{!!order.customerName && <Text style={ui.strong}>{order.customerName}</Text>}
      {[[order.address, 'map-pin'], [order.phone, 'phone']].map(([value, icon]) => <View key={icon} style={ui.row}><Icon name={icon} color={c.red} />
        <Text style={[ui.strong, { fontSize: 21, flex: 1 }]}>{value}</Text></View>)}</>}
    <View style={{ borderTopWidth: 1, borderColor: c.line, paddingTop: 12, gap: 5 }}>{order.items.map(item =>
      <Text key={item.productId} style={ui.strong}>{item.quantity} × {item.name}</Text>)}</View>
    {delivery && <Text style={ui.strong}>Total · {money(order.total)}</Text>}
    <Button title={title} label={title + ' ' + order.id} icon={delivery ? 'truck' : registered ? 'play' : 'check'} busy={busy} color={c.green} onPress={act} />
  </View>;
}
function KitchenTicket({ order }) {
  const minutes = useTimer(order.createdAt);
  return <Ticket order={order} minutes={minutes} />;
}
export default function OrderQueue({ delivery = false }) {
  const { orders } = useOrders();
  const data = delivery ? orders.filter(o => o.status === 'READY') : kitchenQueue(orders);
  return <FlatList data={data} keyExtractor={item => item.id} contentContainerStyle={[ui.page, { maxWidth: 820, gap: 12 }]}
    ListHeaderComponent={<><Heading title={delivery ? 'Expedição' : 'Cozinha'} subtitle={delivery ? 'Confira os dados antes de liberar a entrega.' : 'Produção por ordem de chegada.'} />
      <Text style={ui.section}>{delivery ? 'Prontos para entrega' : 'Fila de produção'} · {data.length}</Text></>}
    ListEmptyComponent={<View style={[ui.box, { alignItems: 'center', paddingVertical: 38 }]}>
      <Icon name={delivery ? 'truck' : 'clock'} size={32} color={c.red} /><Text style={ui.strong}>{delivery ? 'Nenhum pedido pronto' : 'Fila vazia'}</Text>
      <Text style={[ui.muted, { textAlign: 'center' }]}>{delivery ? 'Os pedidos finalizados na cozinha aparecem aqui.' : 'Os pedidos enviados pelo balcão aparecem aqui.'}</Text></View>}
    renderItem={({ item }) => delivery ? <Ticket order={item} delivery /> : <KitchenTicket order={item} />} />;
}
