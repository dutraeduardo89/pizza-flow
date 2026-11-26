const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const money = value => currency.format(value);
export const minutesSince = (createdAt, now = Date.now()) => Math.max(0, Math.floor((now - createdAt) / 60000));
