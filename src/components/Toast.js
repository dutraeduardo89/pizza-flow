import React, { useEffect, useRef } from 'react';
import { Animated, AccessibilityInfo, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/Theme';
import { Icon, ui } from './UI';

export function Toast({ notice, clear }) {
  const offset = useRef(new Animated.Value(-120)).current;
  const { top } = useSafeAreaInsets();
  useEffect(() => {
    if (!notice) return;
    offset.setValue(-120);
    Animated.timing(offset, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    AccessibilityInfo.announceForAccessibility(notice.message);
    const timer = setTimeout(clear, 3600);
    return () => { clearTimeout(timer); offset.stopAnimation(); };
  }, [notice, clear, offset]);
  if (!notice) return null;
  return <Animated.View pointerEvents="none" style={[ui.row, { position: 'absolute', alignSelf: 'center', top: top + 8, maxWidth: '94%',
    padding: 16, borderRadius: 9, backgroundColor: notice.error ? colors.red : colors.green, transform: [{ translateY: offset }] }]}>
    <Icon name={notice.error ? 'alert-circle' : 'check-circle'} color="white" /><Text accessibilityLiveRegion="polite" style={{ color: 'white', flexShrink: 1 }}>{notice.message}</Text>
  </Animated.View>;
}
