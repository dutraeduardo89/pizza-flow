import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors as c, serif, tints } from '../theme/Theme';
import { money } from '../utils/format';
import { Icon, ui } from './UI';

const artwork = {
  margherita: require('../../assets/margherita.png'),
  calabresa: require('../../assets/calabresa.png'),
  queijos: require('../../assets/queijos.png'),
  portuguesa: require('../../assets/portuguesa.png'),
  pepperoni: require('../../assets/pepperoni.png'),
  funghi: require('../../assets/funghi.png'),
};

export function ProductCard({ product, index, width, inCart = 0, disabled, onPress }) {
  const imageSource = artwork[product.id];
  const bgTint = product.tint || tints[index % tints.length];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        product.stock
          ? `Adicionar ${product.name} (${money(product.price)}) à comanda`
          : `${product.name}, sem estoque`
      }
      accessibilityState={{ disabled: disabled || !product.stock }}
      disabled={disabled || !product.stock}
      onPress={onPress}
      style={({ pressed }) => ({
        width,
        opacity: !product.stock ? 0.72 : pressed ? 0.85 : 1,
        borderRadius: 10,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: pressed && product.stock ? c.red : c.line,
        backgroundColor: c.paper,
      })}
    >
      <View style={{ height: 132, backgroundColor: bgTint, alignItems: 'center', justifyContent: 'center', padding: 8 }}>
        {imageSource ? (
          <Image accessible={false} resizeMode="contain" source={imageSource} style={{ width: '96%', height: '96%' }} />
        ) : (
          <View
            style={{
              width: 68,
              height: 68,
              borderRadius: 34,
              borderWidth: 1,
              borderColor: c.line,
              backgroundColor: c.paper,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <MaterialCommunityIcons
              name={product.category === 'Bebidas' ? 'glass-cocktail' : 'silverware-fork-knife'}
              size={28}
              color={c.red}
            />
          </View>
        )}

        {!product.stock && (
          <View
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: '#241F19B5',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: c.paper, fontSize: 12, fontWeight: 'bold', letterSpacing: 1 }}>SEM ESTOQUE</Text>
          </View>
        )}

        {inCart > 0 && (
          <View
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              minWidth: 26,
              height: 26,
              paddingHorizontal: 7,
              borderRadius: 13,
              backgroundColor: c.red,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: c.paper, fontSize: 12, fontWeight: '700' }}>{inCart}×</Text>
          </View>
        )}
      </View>

      <View style={{ padding: 13, gap: 5, flex: 1 }}>
        <Text style={[ui.label, { fontSize: 10 }]}>{product.category}</Text>
        <Text style={{ fontFamily: serif, fontWeight: 'bold', color: c.ink, fontSize: 19, lineHeight: 23 }}>
          {product.name}
        </Text>
        {!!product.description && (
          <Text numberOfLines={2} style={{ fontSize: 13, color: c.muted, lineHeight: 18 }}>
            {product.description}
          </Text>
        )}
        <View style={[ui.between, { marginTop: 6 }]}>
          <Text style={{ fontWeight: '700', fontSize: 16, color: c.red }}>{money(product.price)}</Text>
          <View style={{ backgroundColor: product.stock ? c.tint : c.bg, padding: 6, borderRadius: 20 }}>
            <Icon name="plus" color={product.stock ? c.red : c.muted} size={15} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}
