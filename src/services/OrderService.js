import {
  sanitizeText,
  validateAddress,
  validateCustomerName,
  validateNotes,
  validatePhone,
  validateProduct,
  validateQuantity,
} from '../utils/validation.js';

const nextStatus = {
  REGISTERED: 'IN_PRODUCTION',
  IN_PRODUCTION: 'READY',
  READY: 'DISPATCHED',
};

const TINTS = ['#EAEBCF', '#F4D9C3', '#F5E7BC', '#E2E9CF', '#F2D6C9', '#ECE3D6'];

export function kitchenQueue(orders) {
  return orders
    .filter(order => order.status === 'REGISTERED' || order.status === 'IN_PRODUCTION')
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function readyQueue(orders) {
  return orders
    .filter(order => order.status === 'READY')
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function historyOrders(orders) {
  return orders
    .filter(order => order.status === 'DISPATCHED' || order.status === 'CANCELLED')
    .sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
}

export function summarizeOrders(orders) {
  const kitchen = kitchenQueue(orders);
  const ready = readyQueue(orders);
  const dispatched = orders.filter(order => order.status === 'DISPATCHED');
  const revenueCents = dispatched.reduce((sum, order) => sum + Math.round(Number(order.total || 0) * 100), 0);
  const revenue = revenueCents / 100;
  const averageTicket = dispatched.length > 0 ? Math.round(revenueCents / dispatched.length) / 100 : 0;

  return {
    activeCount: kitchen.length + ready.length,
    kitchenCount: kitchen.length,
    readyCount: ready.length,
    dispatchedCount: dispatched.length,
    revenue,
    averageTicket,
  };
}

export function adjustCart(cart, product, difference) {
  if (!product || !product.stock) return cart;
  const current = Number(cart[product.id] || 0);
  const nextQty = Math.min(20, current + difference);
  const updated = { ...cart };
  if (nextQty <= 0) {
    delete updated[product.id];
  } else {
    updated[product.id] = nextQty;
  }
  return updated;
}

export function orderItems(cart, products) {
  return Object.entries(cart || {}).map(([productId, quantity]) => {
    const product = products.find(item => item.id === productId);
    if (!product || !product.stock) throw new Error('Produto indisponível no estoque.');
    const qtyCheck = validateQuantity(quantity);
    if (!qtyCheck.valid) throw new Error(qtyCheck.error);
    return { productId, name: product.name, price: product.price, quantity: qtyCheck.value };
  });
}

export const totalOf = items =>
  items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0) / 100;

function nextOrderId(orders) {
  let maxNumber = 100;
  for (const order of orders) {
    const match = /^#(\d+)$/.exec(String(order.id || ''));
    if (match) {
      const n = Number(match[1]);
      if (n > maxNumber) maxNumber = n;
    }
  }
  return `#${maxNumber + 1}`;
}

function slugifyProductId(name, existingProducts) {
  const base =
    sanitizeText(name, 40)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'item';

  let candidate = base;
  let suffix = 2;
  const ids = new Set(existingProducts.map(p => p.id));
  while (ids.has(candidate)) {
    candidate = `${base}-${suffix++}`;
  }
  return candidate;
}

export function createOrderService(repository) {
  return {
    load: () => repository.load(),
    consumeRecoveryFlag: () => (repository.consumeRecoveryFlag ? repository.consumeRecoveryFlag() : false),

    async create(draft) {
      const { cart, address, phone, customerName, notes } = draft || {};
      if (!cart || !Object.keys(cart).length) {
        throw new Error('Adicione pelo menos um item à comanda.');
      }

      const nameCheck = validateCustomerName(customerName);
      if (!nameCheck.valid) throw new Error(nameCheck.error);

      const addressCheck = validateAddress(address);
      if (!addressCheck.valid) throw new Error(addressCheck.error);

      const phoneCheck = validatePhone(phone);
      if (!phoneCheck.valid) throw new Error(phoneCheck.error);

      const notesCheck = validateNotes(notes);

      return repository.change(state => {
        const items = orderItems(cart, state.products);
        const time = Date.now();
        const order = {
          id: nextOrderId(state.orders),
          items,
          address: addressCheck.value,
          phone: phoneCheck.formatted,
          customerName: nameCheck.value,
          notes: notesCheck.value,
          total: totalOf(items),
          status: 'REGISTERED',
          createdAt: time,
          updatedAt: time,
        };
        return { ...state, orders: [...state.orders, order] };
      });
    },

    async advance(id, target) {
      return repository.change(state => {
        const order = state.orders.find(item => item.id === id);
        if (!order || !target || nextStatus[order.status] !== target) {
          throw new Error('Etapa inválida para este pedido.');
        }
        return {
          ...state,
          orders: state.orders.map(item =>
            item.id === id ? { ...item, status: target, updatedAt: Date.now() } : item
          ),
        };
      });
    },

    async cancel(id) {
      return repository.change(state => {
        const order = state.orders.find(item => item.id === id);
        if (!order || (order.status !== 'REGISTERED' && order.status !== 'IN_PRODUCTION')) {
          throw new Error('Somente pedidos na fila ou em produção podem ser cancelados.');
        }
        return {
          ...state,
          orders: state.orders.map(item =>
            item.id === id ? { ...item, status: 'CANCELLED', updatedAt: Date.now() } : item
          ),
        };
      });
    },

    async saveProduct(productInput, editingId = null) {
      return repository.change(state => {
        const check = validateProduct(productInput, state.products, editingId);
        if (!check.valid) {
          const firstError = Object.values(check.errors)[0] || 'Dados do produto inválidos.';
          throw new Error(firstError);
        }

        if (editingId) {
          const exists = state.products.some(p => p.id === editingId);
          if (!exists) throw new Error('Produto não encontrado.');
          return {
            ...state,
            products: state.products.map(p => (p.id === editingId ? { ...p, ...check.value } : p)),
          };
        }

        const newProduct = {
          id: slugifyProductId(check.value.name, state.products),
          ...check.value,
          image: null,
          tint: TINTS[state.products.length % TINTS.length],
        };
        return { ...state, products: [...state.products, newProduct] };
      });
    },

    async toggleProductStock(productId) {
      return repository.change(state => {
        const exists = state.products.some(p => p.id === productId);
        if (!exists) throw new Error('Produto não encontrado.');
        return {
          ...state,
          products: state.products.map(p => (p.id === productId ? { ...p, stock: !p.stock } : p)),
        };
      });
    },

    async deleteProduct(productId) {
      return repository.change(state => {
        const exists = state.products.some(p => p.id === productId);
        if (!exists) throw new Error('Produto não encontrado.');
        return {
          ...state,
          products: state.products.filter(p => p.id !== productId),
        };
      });
    },

    async clearHistory() {
      return repository.change(state => ({
        ...state,
        orders: state.orders.filter(o => o.status !== 'DISPATCHED' && o.status !== 'CANCELLED'),
      }));
    },
  };
}
