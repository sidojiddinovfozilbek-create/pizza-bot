const U = (id) => `https://images.unsplash.com/${id}?w=700&q=80`;

export const IMG = {
  pepperoni: U('photo-1628840042765-356cda07504e'),
  qazi: U('photo-1565299624946-b28f40a0ae38'),
  margarita: U('photo-1574071318508-1cdbab80d002'),
  cola: U('photo-1622483767028-3f66f32aef97'),
};

export const stories = [
  {
    id: 'hit',
    label: 'Hit',
    badge: '🔥 HIT',
    title: '3 ta Peperoni pizza',
    price: "140 000 so'm",
    text: "Eng ko'p sotilayotgan Peperoni pizzadan 3 tasini maxsus narxda oling!",
    images: [{ src: IMG.pepperoni, tag: '× 3' }],
  },
  {
    id: 'new',
    label: 'Yangi',
    badge: '🆕 YANGI',
    title: 'Qazi pizza',
    text: "Yangi ta'm: mazali qazi, qo'ziqorin va maxsus sous. Birinchilardan bo'lib sinab ko'ring!",
    images: [{ src: IMG.qazi, tag: 'NEW' }],
  },
  {
    id: 'promo',
    label: 'Aksiya',
    badge: '🎁 AKSIYA',
    title: "2 ta pizza oling, Margarita sovg'a!",
    text: "Istalgan 2 ta pizza buyurtma qilsangiz, har bir buyurtmaga 1 ta Margarita pizza bepul qo'shib beriladi.",
    images: [
      { src: IMG.pepperoni, tag: '1' },
      { src: IMG.qazi, tag: '2' },
      { src: IMG.margarita, tag: "+ sovg'a" },
    ],
  },
  {
    id: 'cola',
    label: 'Kola',
    badge: "🥤 SOVG'A",
    title: "Qazi pizza + Kola sovg'a",
    text: "Qazi pizza buyurtma qilsangiz, har bir buyurtmaga 1 ta Kola bepul qo'shib beriladi.",
    images: [
      { src: IMG.qazi, tag: 'Qazi pizza' },
      { src: IMG.cola, emoji: '🥤', tag: "+ sovg'a" },
    ],
  },
];
