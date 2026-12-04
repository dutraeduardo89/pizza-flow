import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrderRepository, STORAGE_KEY } from '../src/database/OrderRepository.js';
import { adjustCart, createOrderService, kitchenQueue } from '../src/services/OrderService.js';
import { minutesSince, formatPhone } from '../src/utils/format.js';
import {
  validateAddress,
  validateCustomerName,
  validateLogin,
  validatePhone,
  validatePrice,
  validateProduct,
} from '../src/utils/validation.js';

function createMemoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: key => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key),
    dump: () => data,
  };
}

function setup(initial = {}) {
  const storage = createMemoryStorage(initial);
  const repository = createOrderRepository(storage);
  return { storage, repository, service: createOrderService(repository) };
}

const validDraft = {
  customerName: '  Ana   Paula ',
  phone: '(11) 98765-4321',
  address: 'Rua das Oliveiras, 120',
  notes: '  Sem cebola  ',
  cart: { calabresa: 2 },
};

test('order lifecycle: create, reload, require each transition, and dispatch', async () => {
  const { service, storage } = setup();
  const { orders: [order] } = await service.create(validDraft);
  assert.equal(order.total, 92);
  assert.equal(order.customerName, 'Ana Paula');
  assert.equal(order.phone, '(11) 98765-4321');
  assert.equal(order.notes, 'Sem cebola');
  assert.equal(order.status, 'REGISTERED');

  await assert.rejects(service.advance(order.id, 'READY'));
  await service.advance(order.id, 'IN_PRODUCTION');
  assert.equal((await createOrderRepository(storage).load()).orders[0].status, 'IN_PRODUCTION');

  await service.advance(order.id, 'READY');
  assert.equal((await createOrderRepository(storage).load()).orders[0].status, 'READY');

  const { orders } = await service.advance(order.id, 'DISPATCHED');
  assert.equal(orders[0].status, 'DISPATCHED');
  assert.equal(kitchenQueue(orders).length, 0);
  await assert.rejects(service.advance(order.id, 'REGISTERED'));
});

test('cancellation rules and clearing history preserves active orders', async () => {
  const { service } = setup();
  const res1 = await service.create(validDraft);
  const res2 = await service.create(validDraft);
  const id1 = res1.orders[0].id;
  const id2 = res2.orders[1].id;

  await service.cancel(id1);
  let loaded = await service.load();
  assert.equal(loaded.orders.find(o => o.id === id1).status, 'CANCELLED');
  assert.equal(kitchenQueue(loaded.orders).length, 1);

  await service.advance(id2, 'IN_PRODUCTION');
  await service.advance(id2, 'READY');
  await assert.rejects(service.cancel(id2));

  await service.clearHistory();
  loaded = await service.load();
  assert.equal(loaded.orders.length, 1);
  assert.equal(loaded.orders[0].id, id2);
});

test('preserve concurrent orders, FIFO, and stale double-taps', async () => {
  const { service } = setup();
  await Promise.all([service.create(validDraft), service.create(validDraft)]);
  const { orders } = await service.load();
  assert.equal(new Set(orders.map(o => o.id)).size, 2);

  const reversed = [{ ...orders[1], createdAt: 300 }, { ...orders[0], createdAt: 100 }];
  assert.equal(kitchenQueue(reversed)[0].id, orders[0].id);

  const results = await Promise.allSettled([1, 2].map(() => service.advance(orders[0].id, 'IN_PRODUCTION')));
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
});

test('cart bounds (1..20), stock, and checkout validation', async () => {
  const { service } = setup();
  const { products } = await service.load();
  const product = products[0];

  let cart = adjustCart({}, product, 1);
  cart = adjustCart(cart, product, 25);
  assert.equal(cart[product.id], 20);

  cart = adjustCart(cart, product, -20);
  assert.deepEqual(cart, {});
  assert.deepEqual(adjustCart(cart, products.find(p => !p.stock), 1), {});

  for (const patch of [
    { cart: {} },
    { cart: { funghi: 1 } },
    { address: ' ' },
    { address: 'Rua' },
    { phone: '123' },
    { phone: '11111111111' },
    { customerName: '1' },
    { cart: { calabresa: -1 } },
  ]) {
    await assert.rejects(service.create({ ...validDraft, ...patch }));
  }
  assert.equal((await service.load()).orders.length, 0);
});

test('input validation helpers sanitize and reject invalid entries', () => {
  assert.equal(validateCustomerName('  ').valid, true);
  assert.equal(validateCustomerName('A1').valid, false);
  assert.equal(validateAddress('Av. Paulista, 1000').valid, true);
  assert.equal(validatePhone('11988887777').formatted, '(11) 98888-7777');
  assert.equal(formatPhone('1133334444'), '(11) 3333-4444');
  assert.equal(validatePhone('0000000000').valid, false);
  assert.equal(validatePrice('48,50').value, 48.5);
  assert.equal(validatePrice('-10').valid, false);
  assert.equal(validatePrice('abc').valid, false);

  const dup = validateProduct({ name: 'margherita', category: 'Clássicas', price: '45', stock: true }, [
    { id: 'margherita', name: 'Margherita' },
  ]);
  assert.equal(dup.valid, false);

  assert.equal(validateLogin('marco@pizzaflow.com', '1234').valid, true);
  assert.equal(validateLogin('marco silva', '1234').valid, false);
  assert.equal(validateLogin('marco', '12').valid, false);
});

test('corrupted storage recovery and v1 migration', async () => {
  const { repository, service } = setup({ [STORAGE_KEY]: '{broken-json' });
  const loaded = await service.load();
  assert.ok(loaded.products.length >= 6);
  assert.deepEqual(loaded.orders, []);
  assert.equal(repository.consumeRecoveryFlag(), true);
  assert.equal(repository.consumeRecoveryFlag(), false);

  const v1State = {
    products: [{ id: 'margherita', name: 'Margherita', price: 42, stock: true, category: 'Clássicas' }],
    orders: [{ id: '#101', items: [{ productId: 'margherita', name: 'Margherita', price: 42, quantity: 1 }], address: 'Rua A, 10', phone: '11999998888', total: 42, status: 'REGISTERED', createdAt: 1000, updatedAt: 1000 }],
  };
  const migrated = setup({ 'pizzaflow.v1': JSON.stringify(v1State) });
  const state2 = await migrated.service.load();
  assert.equal(state2.orders.length, 1);
  assert.equal(state2.orders[0].id, '#101');
});

test('product CRUD: create, edit, toggle stock, delete', async () => {
  const { service } = setup();
  const afterAdd = await service.saveProduct({
    name: 'Diavola',
    category: 'Especiais',
    price: '58,90',
    description: 'Salame picante e mel trufado.',
    stock: true,
  });
  const created = afterAdd.products.find(p => p.name === 'Diavola');
  assert.ok(created);
  assert.equal(created.price, 58.9);

  const afterToggle = await service.toggleProductStock(created.id);
  assert.equal(afterToggle.products.find(p => p.id === created.id).stock, false);

  const afterEdit = await service.saveProduct(
    { name: 'Diavola Picante', category: 'Especiais', price: '60', description: '', stock: true },
    created.id
  );
  assert.equal(afterEdit.products.find(p => p.id === created.id).name, 'Diavola Picante');

  const afterDelete = await service.deleteProduct(created.id);
  assert.equal(afterDelete.products.some(p => p.id === created.id), false);
});

test('timer displays completed minutes across the delay threshold', () => {
  assert.equal(minutesSince(1000, 1000 + 15 * 60000), 15);
  assert.equal(minutesSince(1000, 1000 + 16 * 60000), 16);
});
