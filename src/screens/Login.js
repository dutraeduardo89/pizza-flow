import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useOrders } from '../contexts/OrderContext';
import { validateLogin } from '../utils/validation';
import { Button, CheckeredMotif, Field, Icon, ui } from '../components/UI';
import { colors as c, serif } from '../theme/Theme';

export default function Login({ onClose }) {
  const { operator, setOperator, notify } = useOrders();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  function submit() {
    const check = validateLogin(identifier, password);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setOperator(check.operatorName);
    notify(`Bem-vindo, ${check.operatorName}.`);
    onClose();
  }

  function logout() {
    setOperator('');
    notify('Sessão do operador encerrada.');
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}
      >
        <View
          style={[
            ui.box,
            {
              width: '100%',
              maxWidth: 440,
              borderTopWidth: 4,
              borderTopColor: c.red,
              padding: 24,
              gap: 18,
            },
          ]}
        >
          <View style={ui.between}>
            <View style={{ gap: 6, flex: 1 }}>
              <View style={ui.row}>
                <MaterialCommunityIcons name="pizza" size={28} color={c.red} />
                <Text style={{ fontFamily: serif, fontSize: 26, fontWeight: 'bold', color: c.red, letterSpacing: -0.8 }}>
                  PizzaFlow
                </Text>
              </View>
              <Text style={[ui.section, { fontSize: 24 }]}>Acesso ao Balcão</Text>
              <Text style={ui.muted}>Entre para identificar o operador nesta estação.</Text>
            </View>
            <CheckeredMotif cols={6} rows={2} />
          </View>

          <Field
            title="E-mail ou usuário"
            value={identifier}
            onChangeText={val => {
              setIdentifier(val);
              if (errors.identifier) setErrors(prev => ({ ...prev, identifier: null }));
            }}
            placeholder="operador@pizzaflow.com ou marco.silva"
            autoCapitalize="none"
            keyboardType="email-address"
            error={errors.identifier}
            maxLength={80}
          />

          <Field
            title="Senha"
            value={password}
            onChangeText={val => {
              setPassword(val);
              if (errors.password) setErrors(prev => ({ ...prev, password: null }));
            }}
            placeholder="Mínimo 4 caracteres"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            error={errors.password}
            maxLength={64}
            rightElement={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                onPress={() => setShowPassword(v => !v)}
                style={{ position: 'absolute', right: 6, width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
              >
                <Icon name={showPassword ? 'eye-off' : 'eye'} size={18} color={c.muted} />
              </Pressable>
            }
          />

          <View style={{ gap: 10 }}>
            <Button title="Entrar no PizzaFlow" icon="arrow-right" onPress={submit} />
            <Button title="Voltar para o Balcão" variant="secondary" onPress={onClose} />
            {!!operator && (
              <Button
                title={`Encerrar sessão de ${operator}`}
                icon="log-out"
                variant="dangerGhost"
                compact
                onPress={logout}
              />
            )}
          </View>

          <View
            style={{
              flexDirection: 'row',
              gap: 8,
              padding: 12,
              backgroundColor: c.bg,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: c.line,
              alignItems: 'flex-start',
            }}
          >
            <Icon name="alert-circle" size={16} color={c.red} />
            <Text style={[ui.muted, { fontSize: 12.5, flex: 1 }]}>
              Tela demonstrativa: não há backend, autenticação real ou armazenamento de senha. O acesso apenas identifica o operador na sessão atual.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
