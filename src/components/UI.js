import React from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors as c, serif } from '../theme/Theme';

export function Icon({ name, size = 20, color = c.ink }) {
  return <Feather accessible={false} name={name} size={size} color={color} />;
}

export function Button({
  title,
  label = title,
  onPress,
  icon,
  busy,
  disabled,
  variant = 'primary',
  compact = false,
  style,
}) {
  const isDisabled = !!(busy || disabled);
  const palette = {
    primary: { bg: c.red, text: c.paper, border: c.red },
    green: { bg: c.green, text: c.paper, border: c.green },
    secondary: { bg: c.paper, text: c.ink, border: c.line },
    dangerGhost: { bg: 'transparent', text: c.red, border: '#E7C2BB' },
  }[variant] || { bg: c.red, text: c.paper, border: c.red };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: !!busy }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        compact && ui.buttonCompact,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: 1,
          opacity: isDisabled ? 0.5 : pressed ? 0.82 : 1,
        },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={palette.text} />
      ) : (
        <>
          {icon && <Icon name={icon} size={compact ? 16 : 18} color={palette.text} />}
          <Text style={[ui.btnText, compact && { fontSize: 14 }, { color: palette.text }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Heading({ title, subtitle, right }) {
  return (
    <View style={ui.headingWrap}>
      <View style={{ flex: 1, gap: 4 }}>
        <Text accessibilityRole="header" style={ui.title}>
          {title}
        </Text>
        {!!subtitle && <Text style={ui.muted}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
}

export function Field({ title, value, onChangeText, error, busy, multiline, rightElement, ...props }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={ui.strong}>{title}</Text>
      <View style={{ position: 'relative', justifyContent: 'center' }}>
        <TextInput
          accessibilityLabel={title}
          value={value}
          onChangeText={onChangeText}
          editable={!busy}
          multiline={multiline}
          placeholderTextColor={c.muted}
          style={[
            ui.input,
            multiline && { minHeight: 78, paddingTop: 12, textAlignVertical: 'top' },
            rightElement && { paddingRight: 48 },
            error && { borderColor: c.red, backgroundColor: '#FFF9F8' },
          ]}
          {...props}
        />
        {rightElement}
      </View>
      {!!error && <Text style={ui.errorText}>{error}</Text>}
    </View>
  );
}

export function StatusTag({ label, tone = 'neutral' }) {
  const tones = {
    neutral: { bg: c.bg, text: c.ink, border: c.line },
    red: { bg: c.tint, text: c.red, border: c.tint },
    green: { bg: c.greenTint, text: c.green, border: c.greenTint },
    muted: { bg: c.bg, text: c.muted, border: c.line },
  };
  const t = tones[tone] || tones.neutral;
  return (
    <View style={[ui.tag, { backgroundColor: t.bg, borderColor: t.border }]}>
      <Text style={[ui.tagText, { color: t.text }]}>{label}</Text>
    </View>
  );
}

export function Pill({ label, active, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={({ pressed }) => [
        ui.pill,
        active && { backgroundColor: c.red, borderColor: c.red },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text style={[ui.pillText, active && { color: c.paper }]}>{label}</Text>
    </Pressable>
  );
}

export function KpiCard({ label, value, tone = 'ink' }) {
  const color = tone === 'red' ? c.red : tone === 'green' ? c.green : c.ink;
  return (
    <View style={ui.kpiBox}>
      <Text style={ui.label}>{label}</Text>
      <Text style={[ui.kpiValue, { color }]}>{value}</Text>
    </View>
  );
}

export function EmptyState({ iconName, title, subtitle, action }) {
  return (
    <View style={[ui.box, { alignItems: 'center', paddingVertical: 34, gap: 8 }]}>
      <Icon name={iconName} size={30} color={c.red} />
      <Text style={[ui.section, { fontSize: 19, textAlign: 'center' }]}>{title}</Text>
      <Text style={[ui.muted, { textAlign: 'center', maxWidth: 360 }]}>{subtitle}</Text>
      {action}
    </View>
  );
}

export function CheckeredMotif({ cols = 9, rows = 2 }) {
  return (
    <View accessible={false} style={{ borderWidth: 1, borderColor: c.line }}>
      {Array.from({ length: rows }, (_, row) => (
        <View key={row} style={{ flexDirection: 'row' }}>
          {Array.from({ length: cols }, (_, col) => (
            <View
              key={col}
              style={{ width: 8, height: 8, backgroundColor: (col + row) % 2 === 0 ? c.red : c.paper }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

export function ConfirmModal({ visible, title, message, confirmLabel = 'Confirmar', danger = false, onCancel, onConfirm }) {
  return (
    <Modal visible={!!visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={ui.modalBackdrop}>
        <View style={ui.modalDialog}>
          <Text style={[ui.section, { fontSize: 21 }]}>{title}</Text>
          <Text style={ui.muted}>{message}</Text>
          <View style={ui.modalActions}>
            <Button title="Voltar" variant="secondary" compact onPress={onCancel} />
            <Button
              title={confirmLabel}
              variant={danger ? 'primary' : 'green'}
              compact
              onPress={onConfirm}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export const ui = StyleSheet.create({
  page: { width: '100%', maxWidth: 1240, alignSelf: 'center', padding: 18, paddingBottom: 36, gap: 16 },
  headingWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderColor: c.line,
  },
  title: { fontFamily: serif, fontSize: 32, fontWeight: 'bold', color: c.ink, letterSpacing: -0.8 },
  section: { fontFamily: serif, fontSize: 22, fontWeight: 'bold', color: c.ink },
  muted: { fontSize: 14, color: c.muted, lineHeight: 20 },
  label: { fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', fontWeight: '700', color: c.muted },
  strong: { fontSize: 15, color: c.ink, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  box: {
    backgroundColor: c.paper,
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 10,
    padding: 18,
    gap: 14,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: c.paper,
    color: c.ink,
    fontSize: 15,
  },
  errorText: { fontSize: 13, color: c.red, fontWeight: '600' },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  buttonCompact: { minHeight: 38, paddingHorizontal: 12 },
  btnText: { fontSize: 15, fontWeight: '700', textAlign: 'center' },
  tag: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  tagText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase' },
  pill: {
    minHeight: 36,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.paper,
    justifyContent: 'center',
  },
  pillText: { fontSize: 13, fontWeight: '700', color: c.muted },
  kpiStrip: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiBox: {
    flex: 1,
    minWidth: 140,
    backgroundColor: c.paper,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 8,
    padding: 12,
    gap: 4,
  },
  kpiValue: { fontFamily: serif, fontSize: 22, fontWeight: 'bold' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(48, 46, 39, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalDialog: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: c.paper,
    borderWidth: 1,
    borderColor: c.line,
    borderTopWidth: 4,
    borderTopColor: c.red,
    borderRadius: 10,
    padding: 20,
    gap: 12,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
});
