const nextStatus = { REGISTERED: 'IN_PRODUCTION', IN_PRODUCTION: 'READY', READY: 'DISPATCHED' };

export function kitchenQueue(orders) {
  return orders.filter(order => ['REGISTERED', 'IN_PRODUCTION'].includes(order.status))
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function adjustCart(cart, product, difference) {
  if (!product.stock) return cart;
  const updated = { ...cart, [product.id]: (cart[product.id] || 0) + difference };
  if (updated[product.id] <= 0) delete updated[product.id];
  return updated;
}

export function orderItems(cart, products) {
  return Object.entries(cart).map(([productId, quantity]) => {
    const product = products.find(item => item.id === productId);
    if (!product?.stock) throw new Error('Produto indisponível no estoque.');
    if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new Error('Quantidade inválida.');
    return { productId, name: product.name, price: product.price, quantity };
  });
}

export const totalOf = items => items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0) / 100;

export function createOrderService(api) {
  return {
    load: api.load,
    async create(draft) {
      const { cart, address, phone, customerName } = draft;
      if (!Object.keys(cart).length) throw new Error('Adicione uma pizza à comanda.');
      if (!address.trim() || !phone.trim()) throw new Error('Preencha o endereço e o telefone.');
      return api.createOrder(state => {
        const items = orderItems(cart, state.products);
        const time = Date.now();
        const id = '#' + (101 + state.orders.length);
        const order = { id, items, address: address.trim(), phone: phone.trim(), customerName: customerName.trim(),
          total: totalOf(items), status: 'REGISTERED', createdAt: time, updatedAt: time };
        return { ...state, orders: [...state.orders, order] };
      });
    },
    async advance(id, target) {
      return api.updateOrderStatus(state => {
        const order = state.orders.find(item => item.id === id);
        if (!order || nextStatus[order.status] !== target || !target) throw new Error('Etapa inválida para este pedido.');
        return { ...state, orders: state.orders.map(item => item.id === id ?
          { ...item, status: target, updatedAt: Date.now() } : item) };
      });
    },
  };
}
