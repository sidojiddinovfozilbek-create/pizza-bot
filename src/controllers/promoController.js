const config = require('../config/default');

const fmt = (n) => Number(n).toLocaleString('ru-RU') + " so'm";

// items: [{productId, qty}], all: barcha mahsulotlar, cola: pullik kola tanlanganmi
exports.buildCart = (items, all, cola) => {
  const lines = [];
  for (const i of items || []) {
    const p = all.find((x) => x.id === Number(i.productId));
    const qty = Math.max(1, parseInt(i.qty) || 1);
    if (p) lines.push({ productId: p.id, name: p.name, price: p.newPrice, qty });
  }
  if (!lines.length) return { lines: [], total: 0 };

  const { bundle, freeItem, freeCola } = config.promos;
  const match = (l, key) => l.name.toLowerCase().includes(key);
  const qtyOf = (key) => lines.filter((l) => match(l, key)).reduce((s, l) => s + l.qty, 0);
  const pizzaCount = lines.reduce((s, l) => s + l.qty, 0);
  const extra = [];

  // 1) 3 ta Peperoni = 140 000 so'm
  const sets = Math.floor(qtyOf(bundle.match) / bundle.qty);
  if (sets > 0) {
    const unit = lines.find((l) => match(l, bundle.match)).price;
    const discount = sets * bundle.qty * unit - sets * bundle.price;
    if (discount > 0) {
      extra.push({
        productId: -1,
        name: `Aksiya: ${sets * bundle.qty} ta Peperoni ${fmt(sets * bundle.price)}`,
        price: -discount, qty: 1, promo: true,
      });
    }
  }

  // 2) Istalgan 2 ta pizza -> 1 ta Margarita sovg'a
  const margarita = all.find((p) => p.name.toLowerCase().includes(freeItem.gift));
  if (margarita && pizzaCount >= freeItem.minPizzas) {
    extra.push({ productId: margarita.id, name: `${margarita.name} (sovg'a)`, price: 0, qty: 1, gift: true });
  }

  // 3) Qazi pizza -> 1 ta Kola sovg'a
  if (qtyOf(freeCola.match) > 0) {
    extra.push({ productId: 0, name: "Kola (sovg'a)", price: 0, qty: 1, gift: true });
  }

  // Pullik kola
  if (cola) extra.push({ productId: 0, name: 'Kola', price: config.colaPrice, qty: 1 });

  const all_lines = [...lines, ...extra];
  const total = all_lines.reduce((s, l) => s + l.price * l.qty, 0);
  return { lines: all_lines, total };
};
