import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors as c } from '../theme/Theme';

export function Toast({ notice, clear }) {
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(clear, 4000);
    return () => clearTimeout(timer);
  }, [notice, clear]);

  if (!notice) return null;

  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: 84,
        alignItems: 'center',
        zIndex: 50,
        pointerEvents: 'box-none',
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: 420,
          backgroundColor: c.ink,
          borderRadius: 10,
          borderLeftWidth: 4,
          borderLeftColor: notice.error ? c.red : c.green,
          paddingHorizontal: 14,
          paddingVertical: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <Text style={{ color: c.paper, fontSize: 14, fontWeight: '600', flex: 1 }}>{notice.message}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar aviso" onPress={clear} hitSlop={8}>
          <Feather name="x" size={18} color={c.paper} />
        </Pressable>
      </View>
    </View>
  );
}
