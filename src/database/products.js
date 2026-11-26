export const products = [
  ['margherita', 'Margherita', 42, true, 'Clássicas'],
  ['calabresa', 'Calabresa', 46, true, 'Clássicas'],
  ['queijos', 'Quatro queijos', 52, true, 'Especiais'],
  ['portuguesa', 'Portuguesa', 49, true, 'Clássicas'],
  ['pepperoni', 'Pepperoni', 54, true, 'Especiais'],
  ['funghi', 'Funghi', 56, false, 'Especiais'],
].map(([id, name, price, stock, category]) => ({ id, name, price, stock, category }));
