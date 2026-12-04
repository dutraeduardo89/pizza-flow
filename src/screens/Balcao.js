import React, { useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useOrders } from '../contexts/OrderContext';
import { orderItems, totalOf } from '../services/OrderService';
import { validateAddress, validateCustomerName, validatePhone } from '../utils/validation';
import { ProductCard } from '../components/ProductCard';
import { Button, EmptyState, Field, Heading, Icon, Pill, ui } from '../components/UI';
import { colors as c, serif } from '../theme/Theme';
import { money } from '../utils/format';

function Step({ icon, label, action, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={action}
      style={({ pressed }) => ({
        minHeight: 40,
        minWidth: 40,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: c.bg,
        borderWidth: 1,
        borderColor: c.line,
        borderRadius: 8,
        opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
      })}
    >
      <Icon name={icon} size={16} />
    </Pressable>
  );
}

export default function Balcao() {
  const { products, cart, adjustCartItem, clearCart, create, notify } = useOrders();
  const { width } = useWindowDimensions();
  const wide = width >= 920;

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [customerName, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const [grid, setGrid] = useState(0);

  const categories = useMemo(() => ['Todas', ...new Set(products.map(p => p.category))], [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(p => {
      if (category !== 'Todas' && p.category !== category) return false;
      if (onlyAvailable && !p.stock) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, category, onlyAvailable, query]);

  let items = [];
  try {
    items = orderItems(cart, products);
  } catch {
    items = [];
  }
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const columns = grid >= 620 ? 3 : grid < 320 ? 1 : 2;
  const cardWidth = grid > 0 ? Math.floor((grid - 12 * (columns - 1)) / columns) : 160;

  async function submit() {
    if (locked.current) return;

    const nextErrors = {};
    if (!items.length) nextErrors.cart = 'Adicione pelo menos um item do cardápio antes de enviar.';
    const nameCheck = validateCustomerName(customerName);
    if (!nameCheck.valid) nextErrors.customerName = nameCheck.error;
    const addressCheck = validateAddress(address);
    if (!addressCheck.valid) nextErrors.address = addressCheck.error;
    const phoneCheck = validatePhone(phone);
    if (!phoneCheck.valid) nextErrors.phone = phoneCheck.error;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      notify('Revise os campos destacados na comanda.', true);
      return;
    }

    locked.current = true;
    setBusy(true);
    try {
      const ok = await create({ cart, address, phone, customerName, notes });
      if (ok) {
        setAddress('');
        setPhone('');
        setName('');
        setNotes('');
        setErrors({});
      }
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.page}>
        <Heading
          title="Balcão de pedidos"
          subtitle="Monte a comanda, confira os valores em reais e envie para o forno."
          right={
            <Text style={ui.label}>
              {products.filter(p => p.stock).length} disponíveis · {products.length} itens
            </Text>
          }
        />

        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 22, alignItems: 'flex-start' }}>
          <View style={{ flex: wide ? 1 : undefined, width: wide ? undefined : '100%', gap: 14 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, minWidth: 210, position: 'relative', justifyContent: 'center' }}>
                <View style={{ position: 'absolute', left: 12, zIndex: 1 }}>
                  <Icon name="search" size={16} color={c.muted} />
                </View>
                <TextInput
                  accessibilityLabel="Buscar no cardápio"
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Buscar pizza, bebida ou ingrediente..."
                  placeholderTextColor={c.muted}
                  style={[ui.input, { paddingLeft: 38 }]}
                />
              </View>
              <View style={ui.row}>
                <Switch
                  value={onlyAvailable}
                  onValueChange={setOnlyAvailable}
                  trackColor={{ false: c.line, true: c.red }}
                  thumbColor={c.paper}
                />
                <Text style={ui.strong}>Somente disponíveis</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {categories.map(cat => (
                <Pill key={cat} label={cat} active={category === cat} onPress={() => setCategory(cat)} />
              ))}
            </View>

            <View onLayout={e => setGrid(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {grid > 0 && filtered.length === 0 ? (
                <View style={{ width: '100%' }}>
                  <EmptyState
                    iconName="search"
                    title="Nenhum item encontrado"
                    subtitle="Ajuste a busca ou limpe os filtros para visualizar todo o cardápio."
                    action={
                      <Button
                        title="Limpar filtros"
                        variant="secondary"
                        compact
                        onPress={() => {
                          setQuery('');
                          setCategory('Todas');
                          setOnlyAvailable(false);
                        }}
                      />
                    }
                  />
                </View>
              ) : (
                grid > 0 &&
                filtered.map((p, i) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    index={i}
                    inCart={cart[p.id] || 0}
                    disabled={busy}
                    width={cardWidth}
                    onPress={() => {
                      adjustCartItem(p, 1);
                      if (errors.cart) setErrors(prev => ({ ...prev, cart: null }));
                    }}
                  />
                ))
              )}
            </View>
          </View>

          <View style={[ui.box, { width: wide ? 360 : '100%', borderTopColor: c.red, borderTopWidth: 4 }]}>
            <View style={ui.between}>
              <View style={ui.row}>
                <Icon name="shopping-bag" color={c.red} size={18} />
                <Text style={ui.section}>Comanda</Text>
              </View>
              <Text style={ui.label}>
                {count} {count === 1 ? 'item' : 'itens'}
              </Text>
            </View>

            {count === 0 ? (
              <View
                style={{
                  paddingVertical: 18,
                  paddingHorizontal: 12,
                  backgroundColor: c.bg,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderStyle: 'dashed',
                  borderColor: c.line,
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Text style={ui.strong}>Comanda vazia</Text>
                <Text style={ui.muted}>Toque em um item do cardápio para adicionar.</Text>
              </View>
            ) : (
              <View style={{ gap: 12 }}>
                {items.map(item => {
                  const p = products.find(product => product.id === item.productId);
                  return (
                    <View key={p.id} style={{ gap: 8, paddingBottom: 10, borderBottomWidth: 1, borderColor: c.line }}>
                      <View style={ui.between}>
                        <Text style={[ui.strong, { flex: 1 }]}>{p.name}</Text>
                        <Text style={ui.strong}>{money(p.price * item.quantity)}</Text>
                      </View>
                      <View style={ui.between}>
                        <View style={ui.row}>
                          <Step
                            icon="minus"
                            label={`Remover uma unidade de ${p.name}`}
                            disabled={busy}
                            action={() => adjustCartItem(p, -1)}
                          />
                          <Text style={[ui.strong, { minWidth: 22, textAlign: 'center' }]}>{item.quantity}</Text>
                          <Step
                            icon="plus"
                            label={`Adicionar mais uma unidade de ${p.name}`}
                            disabled={busy || item.quantity >= 20}
                            action={() => adjustCartItem(p, 1)}
                          />
                        </View>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Excluir ${p.name} da comanda`}
                          disabled={busy}
                          onPress={() => adjustCartItem(p, -item.quantity)}
                          hitSlop={8}
                          style={{ padding: 6 }}
                        >
                          <Icon name="trash-2" size={16} color={c.muted} />
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
                <Button title="Limpar comanda" icon="x" variant="secondary" compact disabled={busy} onPress={clearCart} />
              </View>
            )}

            <View style={[ui.between, { paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line }]}>
              <Text style={ui.strong}>Total</Text>
              <Text style={{ fontFamily: serif, fontSize: 24, fontWeight: 'bold', color: c.red }}>{money(totalOf(items))}</Text>
            </View>

            <Field
              title="Cliente (opcional)"
              placeholder="Nome do cliente"
              value={customerName}
              onChangeText={val => {
                setName(val);
                if (errors.customerName) setErrors(prev => ({ ...prev, customerName: null }));
              }}
              error={errors.customerName}
              busy={busy}
              maxLength={60}
            />
            <Field
              title="Endereço de entrega *"
              placeholder="Rua, número e complemento"
              value={address}
              onChangeText={val => {
                setAddress(val);
                if (errors.address) setErrors(prev => ({ ...prev, address: null }));
              }}
              error={errors.address}
              busy={busy}
              maxLength={140}
            />
            <Field
              title="Telefone *"
              placeholder="(11) 99999-9999"
              value={phone}
              onChangeText={val => {
                setPhone(val);
                if (errors.phone) setErrors(prev => ({ ...prev, phone: null }));
              }}
              error={errors.phone}
              busy={busy}
              keyboardType="phone-pad"
              maxLength={20}
            />
            <Field
              title="Observações (opcional)"
              placeholder="Sem cebola, massa bem assada..."
              value={notes}
              onChangeText={setNotes}
              busy={busy}
              multiline
              maxLength={160}
            />

            {!!errors.cart && <Text style={ui.errorText}>{errors.cart}</Text>}
            <Button title="Enviar à cozinha" icon="arrow-right" busy={busy} onPress={submit} />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
