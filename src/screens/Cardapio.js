import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Switch, Text, useWindowDimensions, View } from 'react-native';
import { useOrders } from '../contexts/OrderContext';
import { validateProduct } from '../utils/validation';
import { money } from '../utils/format';
import { Button, ConfirmModal, EmptyState, Field, Heading, Pill, StatusTag, ui } from '../components/UI';
import { colors as c, serif } from '../theme/Theme';

const CATEGORIES = ['Clássicas', 'Especiais', 'Bebidas', 'Sobremesas'];

export default function Cardapio() {
  const { products, saveProduct, toggleProductStock, deleteProduct, notify } = useOrders();
  const { width } = useWindowDimensions();
  const wide = width >= 920;

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Clássicas');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState(true);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  function resetForm() {
    setEditingId(null);
    setName('');
    setCategory('Clássicas');
    setPrice('');
    setDescription('');
    setStock(true);
    setErrors({});
  }

  function startEdit(product) {
    setEditingId(product.id);
    setName(product.name);
    setCategory(product.category || 'Clássicas');
    setPrice(String(product.price).replace('.', ','));
    setDescription(product.description || '');
    setStock(Boolean(product.stock));
    setErrors({});
  }

  async function submit() {
    if (busy) return;
    const input = { name, category, price, description, stock };
    const check = validateProduct(input, products, editingId);
    if (!check.valid) {
      setErrors(check.errors);
      notify('Corrija os campos do produto.', true);
      return;
    }

    setBusy(true);
    try {
      const ok = await saveProduct(input, editingId);
      if (ok) resetForm();
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.page}>
        <Heading
          title="Cardápio"
          subtitle="Cadastre sabores, ajuste preços e controle a disponibilidade de estoque."
          right={<Text style={ui.label}>{products.length} itens cadastrados</Text>}
        />

        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 22, alignItems: 'flex-start' }}>
          <View style={[ui.box, { width: wide ? 360 : '100%', borderTopWidth: 4, borderTopColor: c.red }]}>
            <Text style={ui.section}>{editingId ? 'Editar item' : 'Novo item no cardápio'}</Text>

            <Field
              title="Nome do produto *"
              value={name}
              onChangeText={val => {
                setName(val);
                if (errors.name) setErrors(prev => ({ ...prev, name: null }));
              }}
              placeholder="Ex.: Diavola"
              error={errors.name}
              busy={busy}
              maxLength={60}
            />

            <View style={{ gap: 6 }}>
              <Text style={ui.strong}>Categoria *</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {CATEGORIES.map(cat => (
                  <Pill key={cat} label={cat} active={category === cat} onPress={() => setCategory(cat)} />
                ))}
              </View>
              {!!errors.category && <Text style={ui.errorText}>{errors.category}</Text>}
            </View>

            <Field
              title="Preço (R$) *"
              value={price}
              onChangeText={val => {
                setPrice(val);
                if (errors.price) setErrors(prev => ({ ...prev, price: null }));
              }}
              placeholder="48,00"
              keyboardType="decimal-pad"
              error={errors.price}
              busy={busy}
              maxLength={12}
            />

            <Field
              title="Descrição (opcional)"
              value={description}
              onChangeText={setDescription}
              placeholder="Ingredientes principais e detalhes do preparo"
              multiline
              busy={busy}
              maxLength={140}
            />

            <View style={ui.row}>
              <Switch
                value={stock}
                onValueChange={setStock}
                disabled={busy}
                trackColor={{ false: c.line, true: c.red }}
                thumbColor={c.paper}
              />
              <Text style={ui.strong}>Disponível para venda no balcão</Text>
            </View>

            <Button
              title={editingId ? 'Salvar alterações' : 'Adicionar ao cardápio'}
              icon="check"
              busy={busy}
              onPress={submit}
            />
            {!!editingId && <Button title="Cancelar edição" variant="secondary" disabled={busy} onPress={resetForm} />}
          </View>

          <View style={{ flex: wide ? 1 : undefined, width: wide ? undefined : '100%', gap: 10 }}>
            {products.length === 0 ? (
              <EmptyState
                iconName="book-open"
                title="Cardápio vazio"
                subtitle="Adicione o primeiro item usando o formulário."
              />
            ) : (
              products.map(product => (
                <View key={product.id} style={[ui.box, { padding: 14, gap: 10 }]}>
                  <View style={ui.between}>
                    <View style={{ flex: 1, gap: 6 }}>
                      <Text style={{ fontFamily: serif, fontSize: 18, fontWeight: 'bold', color: c.ink }}>{product.name}</Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                        <StatusTag label={product.category} tone="neutral" />
                        <StatusTag label={product.stock ? 'Disponível' : 'Sem estoque'} tone={product.stock ? 'green' : 'muted'} />
                      </View>
                    </View>
                    <Text style={{ fontSize: 17, fontWeight: '700', color: c.red }}>{money(product.price)}</Text>
                  </View>

                  {!!product.description && <Text style={ui.muted}>{product.description}</Text>}

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    <Button
                      title={product.stock ? 'Pausar' : 'Ativar'}
                      variant="secondary"
                      compact
                      disabled={busy}
                      onPress={() => toggleProductStock(product.id)}
                    />
                    <Button
                      title="Editar"
                      icon="edit-2"
                      variant="secondary"
                      compact
                      disabled={busy}
                      onPress={() => startEdit(product)}
                    />
                    <Button
                      title="Excluir"
                      icon="trash-2"
                      variant="dangerGhost"
                      compact
                      disabled={busy}
                      onPress={() => setDeleteTarget(product)}
                    />
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      <ConfirmModal
        visible={!!deleteTarget}
        title={`Excluir "${deleteTarget?.name || ''}"?`}
        message="O item será removido do cardápio. Pedidos já registrados mantêm o histórico."
        confirmLabel="Excluir item"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          const target = deleteTarget;
          setDeleteTarget(null);
          if (target) {
            const ok = await deleteProduct(target.id);
            if (ok && editingId === target.id) resetForm();
          }
        }}
      />
    </KeyboardAvoidingView>
  );
}
