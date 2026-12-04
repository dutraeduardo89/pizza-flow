import { products as defaultProducts } from './products.js';
import { sanitizeText } from '../utils/validation.js';

export const STORAGE_KEY = 'pizzaflow.v2';
const LEGACY_KEY = 'pizzaflow.v1';
const DRAFT_KEY = 'pizzaflow.draft.v1';
const OPERATOR_KEY = 'pizzaflow.operator.v1';

const VALID_STATUSES = new Set(['REGISTERED', 'IN_PRODUCTION', 'READY', 'DISPATCHED', 'CANCELLED']);

function cloneDefaults() {
  return defaultProducts.map(item => ({ ...item }));
}

function defaultState() {
  return { products: cloneDefaults(), orders: [] };
}

function sanitizeProductRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = sanitizeText(raw.id, 60);
  const name = sanitizeText(raw.name, 60);
  const category = sanitizeText(raw.category, 30) || 'Clássicas';
  const price = Math.round(Number(raw.price) * 100) / 100;
  if (!id || !name || !Number.isFinite(price) || price <= 0) return null;

  const fallback = defaultProducts.find(p => p.id === id);
  return {
    id,
    name,
    price,
    stock: Boolean(raw.stock),
    category,
    description: sanitizeText(raw.description ?? fallback?.description ?? '', 140),
    image: typeof raw.image === 'string' ? raw.image : (fallback?.image ?? null),
    tint: typeof raw.tint === 'string' ? raw.tint : (fallback?.tint ?? '#ECE3D6'),
  };
}

function sanitizeOrderItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const productId = sanitizeText(raw.productId, 60);
  const name = sanitizeText(raw.name, 60);
  const price = Math.round(Number(raw.price) * 100) / 100;
  const quantity = Number(raw.quantity);
  if (!productId || !name || !Number.isFinite(price) || price <= 0 || !Number.isSafeInteger(quantity) || quantity <= 0) {
    return null;
  }
  return { productId, name, price, quantity };
}

function sanitizeOrderRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = sanitizeText(raw.id, 20);
  const address = sanitizeText(raw.address, 140);
  const phone = sanitizeText(raw.phone, 25);
  const status = VALID_STATUSES.has(raw.status) ? raw.status : 'REGISTERED';
  const items = Array.isArray(raw.items) ? raw.items.map(sanitizeOrderItem).filter(Boolean) : [];
  if (!id || !address || !phone || items.length === 0) return null;

  const total = Math.round(Number(raw.total) * 100) / 100;
  const createdAt = Number.isFinite(Number(raw.createdAt)) ? Number(raw.createdAt) : Date.now();
  const updatedAt = Number.isFinite(Number(raw.updatedAt)) ? Number(raw.updatedAt) : createdAt;

  return {
    id,
    items,
    address,
    phone,
    customerName: sanitizeText(raw.customerName, 60),
    notes: sanitizeText(raw.notes, 160),
    total: Number.isFinite(total) && total > 0 ? total : items.reduce((s, i) => s + i.price * i.quantity, 0),
    status,
    createdAt,
    updatedAt,
  };
}

function sanitizeState(parsed) {
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.products) || !Array.isArray(parsed.orders)) {
    return { state: defaultState(), valid: false };
  }
  const products = parsed.products.map(sanitizeProductRecord).filter(Boolean);
  const orders = parsed.orders.map(sanitizeOrderRecord).filter(Boolean);
  return {
    state: {
      products: products.length > 0 ? products : cloneDefaults(),
      orders,
    },
    valid: true,
  };
}

export function createOrderRepository(storage = globalThis.localStorage) {
  let pending = Promise.resolve();
  let recoveredOnRead = false;

  async function read() {
    const stored = await storage.getItem(STORAGE_KEY);
    if (stored !== null) {
      try {
        const parsed = JSON.parse(stored);
        const { state, valid } = sanitizeState(parsed);
        if (!valid) {
          recoveredOnRead = true;
          await storage.setItem(STORAGE_KEY, JSON.stringify(state));
        }
        return state;
      } catch {
        recoveredOnRead = true;
        const fresh = defaultState();
        await storage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
    }

    const legacy = await storage.getItem(LEGACY_KEY);
    if (legacy !== null) {
      try {
        const parsed = JSON.parse(legacy);
        const { state, valid } = sanitizeState(parsed);
        if (!valid) recoveredOnRead = true;
        await storage.setItem(STORAGE_KEY, JSON.stringify(state));
        return state;
      } catch {
        recoveredOnRead = true;
      }
    }

    const initial = defaultState();
    await storage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  function enqueue(work) {
    const operation = pending.then(work);
    pending = operation.catch(() => {});
    return operation;
  }

  return {
    load: () => enqueue(read),
    change: transform =>
      enqueue(async () => {
        const current = await read();
        const next = transform(current);
        await storage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      }),
    consumeRecoveryFlag() {
      const value = recoveredOnRead;
      recoveredOnRead = false;
      return value;
    },
  };
}

export async function loadDraftCart(storage = globalThis.localStorage) {
  try {
    const raw = await storage?.getItem(DRAFT_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean = {};
    for (const [id, qty] of Object.entries(parsed)) {
      const key = sanitizeText(id, 60);
      if (key && Number.isSafeInteger(qty) && qty >= 1 && qty <= 20) {
        clean[key] = qty;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export async function saveDraftCart(cart, storage = globalThis.localStorage) {
  try {
    if (!storage) return;
    if (!cart || !Object.keys(cart).length) {
      await storage.removeItem(DRAFT_KEY);
      return;
    }
    await storage.setItem(DRAFT_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadOperator(storage = globalThis.sessionStorage) {
  try {
    const raw = storage?.getItem(OPERATOR_KEY);
    return raw ? sanitizeText(raw, 40) : '';
  } catch {
    return '';
  }
}

export function saveOperator(name, storage = globalThis.sessionStorage) {
  try {
    if (!storage) return;
    const clean = sanitizeText(name, 40);
    if (!clean) {
      storage.removeItem(OPERATOR_KEY);
      return;
    }
    storage.setItem(OPERATOR_KEY, clean);
  } catch {
    // Ignore storage errors cleanly
  }
}
