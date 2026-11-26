import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors as c, serif } from '../theme/Theme';

export function Icon({ name, size = 20, color = c.ink }) {
  return <Feather accessible={false} name={name} size={size} color={color} />;
}
export function Button({ title, label = title, onPress, icon, busy, disabled, color = c.red }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!(busy || disabled), busy: !!busy }}
    disabled={busy || disabled} onPress={onPress} style={({ pressed }) => [ui.button, { backgroundColor: color, opacity: pressed ? 0.8 : 1 }]}>
    {busy ? <ActivityIndicator color="white" /> : <>{icon && <Icon name={icon} color="white" />}<Text style={ui.btnText}>{title}</Text></>}
  </Pressable>;
}
export function Heading({ title, subtitle }) {
  return <View style={{ gap: 5, marginBottom: 24 }}><Text accessibilityRole="header" style={ui.title}>{title}</Text>
    <Text style={ui.muted}>{subtitle}</Text></View>;
}
export const ui = StyleSheet.create({
  page: { width: '100%', maxWidth: 1240, alignSelf: 'center', padding: 20, paddingVertical: 28 },
  title: { fontFamily: serif, fontSize: 42, fontWeight: 'bold', color: c.ink, letterSpacing: -1.6 },
  section: { fontFamily: serif, fontSize: 26, fontWeight: 'bold', color: c.ink },
  muted: { fontSize: 15, color: c.muted, lineHeight: 22 },
  label: { fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', fontWeight: '700', color: c.muted },
  strong: { fontSize: 16, color: c.ink, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  box: { backgroundColor: c.paper, borderColor: c.line, borderWidth: 1, borderRadius: 16, padding: 20, gap: 16 },
  button: { minHeight: 56, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, paddingHorizontal: 12, borderRadius: 9 },
  btnText: { fontSize: 16, fontWeight: '700', color: 'white', textAlign: 'center' },
});
