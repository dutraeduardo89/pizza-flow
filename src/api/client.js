export function createClient(repository, random = Math.random, sleep = ms => new Promise(resolve => setTimeout(resolve, ms))) {
  async function request(operation) {
    await sleep(500 + Math.floor(random() * 501));
    if (random() < 0.1) throw new Error('Falha na conexão. Tente novamente.');
    return operation();
  }
  return {
    load: () => request(repository.load),
    createOrder: transform => request(() => repository.change(transform)),
    updateOrderStatus: transform => request(() => repository.change(transform)),
  };
}
