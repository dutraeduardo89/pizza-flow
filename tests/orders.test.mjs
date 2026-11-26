import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrderRepository } from '../src/database/OrderRepository.js';
import { createClient } from '../src/api/client.js';
import { createOrderService, kitchenQueue, adjustCart } from '../src/services/OrderService.js';
import { minutesSince } from '../src/utils/format.js';

function setup() {
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const repository = createOrderRepository(storage);
  const api = createClient(repository, () => 0.5, async ms => assert.equal(ms, 750));
  return { storage, repository, service: createOrderService(api) };
}
const draft = { customerName: ' Ana ', phone: '1234', address: 'Rua A', cart: { calabresa: 2 } };

test('create, reload, require each transition, and dispatch', async () => {
  const { service, storage } = setup();
  const { orders: [order] } = await service.create(draft);
  assert.equal(order.total, 92);
  assert.equal(order.customerName, 'Ana');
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

test('preserve concurrent orders, FIFO and stale double-taps', async () => {
  const { service } = setup();
  await Promise.all([service.create(draft), service.create(draft)]);
  const { orders } = await service.load();
  assert.equal(new Set(orders.map(o => o.id)).size, 2);
  const reversed = [{ ...orders[1], createdAt: 300 }, { ...orders[0], createdAt: 100 }];
  assert.equal(kitchenQueue(reversed)[0].id, orders[0].id);
  const results = await Promise.allSettled([1, 2].map(() => service.advance(orders[0].id, 'IN_PRODUCTION')));
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
});

test('cart quantities, stock and checkout validation', async () => {
  const { service } = setup();
  const { products } = await service.load();
  const product = products[0];
  let cart = adjustCart({}, product, 1);
  cart = adjustCart(cart, product, 1);
  assert.equal(cart[product.id], 2);
  cart = adjustCart(adjustCart(cart, product, -1), product, -1);
  assert.deepEqual(cart, {});
  assert.deepEqual(adjustCart(cart, products.find(p => !p.stock), 1), {});
  for (const changes of [{ cart: {} }, { cart: { funghi: 1 } }, { address: ' ' }, { phone: '' }, { cart: { calabresa: -1 } }])
    await assert.rejects(service.create({ ...draft, ...changes }));
  assert.equal((await service.load()).orders.length, 0);
});

test('network failure leaves draft retryable and storage intact', async () => {
  const { service, repository } = setup();
  const failing = createOrderService(createClient(repository, () => 0.09, async () => {}));
  await assert.rejects(failing.create(draft));
  assert.equal((await service.load()).orders.length, 0);
  assert.equal((await service.create(draft)).orders.length, 1);
});
test('timer displays completed minutes across the delay threshold', () => {
  assert.equal(minutesSince(1000, 1000 + 15 * 60000), 15);
  assert.equal(minutesSince(1000, 1000 + 16 * 60000), 16);
});
