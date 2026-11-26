import { products } from './products.js';

const key = 'pizzaflow.v1';

export function createOrderRepository(storage) {
  let pending = Promise.resolve();
  async function read() {
    const stored = await storage.getItem(key);
    if (stored !== null) return JSON.parse(stored);
    const initial = { products, orders: [] };
    await storage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  function enqueue(work) {
    const operation = pending.then(work);
    pending = operation.catch(() => {});
    return operation;
  }
  return {
    load: () => enqueue(read),
    change: transform => enqueue(async () => {
      const state = transform(await read());
      await storage.setItem(key, JSON.stringify(state));
      return state;
    }),
  };
}
