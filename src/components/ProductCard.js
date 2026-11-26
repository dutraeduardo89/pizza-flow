import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { colors as c, serif } from '../theme/Theme';
import { money } from '../utils/format';
import { Icon, ui } from './UI';

const artwork = {
  margherita: require('../../assets/margherita.png'), calabresa: require('../../assets/calabresa.png'),
  queijos: require('../../assets/queijos.png'), portuguesa: require('../../assets/portuguesa.png'),
  pepperoni: require('../../assets/pepperoni.png'), funghi: require('../../assets/funghi.png'),
};
const tints = ['#EAEBCF', '#F4D9C3', '#F5E7BC', '#E2E9CF', '#F2D6C9', '#ECE3D6'];
export function ProductCard({ product, index, width, disabled, onPress }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={product.stock ? 'Adicionar pizza ' + product.name + ' à comanda' : product.name + ', sem estoque'}
    accessibilityState={{ disabled: disabled || !product.stock }} disabled={disabled || !product.stock} onPress={onPress}
    style={({ pressed }) => ({ width, opacity: pressed ? 0.8 : 1, borderRadius: 13, overflow: 'hidden', borderWidth: 1, borderColor: c.line, backgroundColor: c.paper })}>
    <View style={{ height: 138, backgroundColor: tints[index], alignItems: 'center', justifyContent: 'center' }}>
      <Image accessible={false} resizeMode="contain" source={artwork[product.id]} style={{ width: '96%', height: '97%' }} />
      {!product.stock && <View style={{ position: 'absolute', inset: 0, top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#241F19AA', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold', letterSpacing: 1 }}>SEM ESTOQUE</Text></View>}
    </View>
    <View style={{ padding: 13, gap: 5 }}>
      <Text style={[ui.label, { fontSize: 10 }]}>{product.category}</Text>
      <Text style={{ fontFamily: serif, fontWeight: 'bold', color: c.ink, fontSize: 21 }}>{product.name}</Text>
      <View style={ui.between}><Text style={{ fontWeight: '700', color: c.red }}>{money(product.price)}</Text>
        <View style={{ backgroundColor: product.stock ? c.tint : c.bg, padding: 4, borderRadius: 20 }}><Icon name="plus" color={product.stock ? c.red : c.muted} size={16} /></View>
      </View>
    </View>
  </Pressable>;
}
