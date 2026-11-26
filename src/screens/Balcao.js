import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useOrders } from '../contexts/OrderContext';
import { adjustCart, orderItems, totalOf } from '../services/OrderService';
import { ProductCard } from '../components/ProductCard';
import { Button, Heading, Icon, ui } from '../components/UI';
import { colors as c } from '../theme/Theme';
import { money } from '../utils/format';

function Field({ title, value, update, busy, ...props }) {
  return <View style={{ gap: 6 }}><Text style={ui.strong}>{title}</Text>
    <TextInput accessibilityLabel={title} value={value} onChangeText={update} editable={!busy} placeholderTextColor={c.muted}
      style={{ minHeight: 56, borderWidth: 1, borderColor: c.line, borderRadius: 8, paddingHorizontal: 12, color: c.ink, fontSize: 16 }} {...props} />
  </View>;
}
function Step({ icon, label, action, disabled }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={action}
    style={{ minHeight: 56, minWidth: 56, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg, borderRadius: 8 }}><Icon name={icon} /></Pressable>;
}
export default function Balcao() {
  const { products, create } = useOrders();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const [cart, setCart] = useState({});
  const [customerName, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const [grid, setGrid] = useState(0);
  const items = orderItems(cart, products);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const columns = grid >= 600 ? 3 : grid < 270 ? 1 : 2;
  function adjust(product, delta) {
    if (!locked.current) setCart(current => adjustCart(current, product, delta));
  }
  async function submit() {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    try {
      if (await create({ cart, address, phone, customerName })) {
        setCart({}); setAddress(''); setPhone(''); setName('');
      }
    } finally { locked.current = false; setBusy(false); }
  }
  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.page}>
      <Heading title="Balcão de pedidos" subtitle="Monte a comanda e envie o pedido para a cozinha." />
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 24, alignItems: 'stretch' }}>
        <View style={{ flex: wide ? 1 : undefined, gap: 14 }}>
          <View style={ui.between}><Text style={ui.section}>Cardápio</Text><Text style={ui.muted}>{products.length} sabores</Text></View>
          <View onLayout={e => setGrid(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {grid > 0 && products.map((p, i) => <ProductCard key={p.id} product={p} index={i} disabled={busy}
              width={Math.floor((grid - 12 * (columns - 1)) / columns)} onPress={() => adjust(p, 1)} />)}
          </View>
        </View>
        <View style={[ui.box, { width: wide ? 340 : '100%', alignSelf: 'flex-start', borderTopColor: c.red, borderTopWidth: 4 }]}>
          <View style={ui.between}><View style={ui.row}><Icon name="file-text" color={c.red} /><Text style={ui.section}>Comanda</Text></View>
            <Text style={ui.muted}>{count} {count === 1 ? 'item' : 'itens'}</Text></View>
          {!count && <View style={{ paddingVertical: 15, backgroundColor: c.bg, alignItems: 'center', gap: 5, borderRadius: 8 }}>
            <Text style={ui.strong}>Comanda vazia</Text><Text style={ui.muted}>Toque em uma pizza para adicionar.</Text></View>}
          {items.map(item => {
            const p = products.find(product => product.id === item.productId);
            return <View key={p.id} style={{ gap: 6 }}><View style={ui.between}><Text style={ui.strong}>{p.name}</Text><Text style={ui.strong}>{money(p.price * item.quantity)}</Text></View>
              <View style={ui.row}><Step icon="minus" label={'Remover uma ' + p.name} disabled={busy} action={() => adjust(p, -1)} />
              <Text style={ui.strong}>{item.quantity}</Text><Step icon="plus" label={'Adicionar mais uma ' + p.name} disabled={busy} action={() => adjust(p, 1)} /></View></View>;
          })}
          <View style={[ui.between, { paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line }]}>
            <Text style={ui.strong}>Total</Text><Text style={[ui.section, { color: c.red }]}>{money(totalOf(items))}</Text></View>
          <Field title="Cliente (opcional)" placeholder="Nome do cliente" value={customerName} update={setName} busy={busy} />
          <Field title="Endereço de entrega" placeholder="Rua, número e complemento" value={address} update={setAddress} busy={busy} />
          <Field title="Telefone" placeholder="(00) 00000-0000" value={phone} update={setPhone} busy={busy} keyboardType="phone-pad" />
          <Button title="Enviar à cozinha" icon="arrow-right" busy={busy} onPress={submit} />
        </View>
      </View>
    </ScrollView>
  </KeyboardAvoidingView>;
}
