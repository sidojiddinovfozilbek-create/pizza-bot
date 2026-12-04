const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const pizzas = [
  { name: 'Margarita', category: 'Klassik', oldPrice: 65000, newPrice: 55000,
    description: 'Pomidor sousi, Mozzarella pishlog\'i, Yangi rayhon, Zaytun moyi',
    imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700&q=80' },
  { name: 'Peperoni', category: 'Go\'shtli', oldPrice: 82000, newPrice: 69000,
    description: 'Pomidor sousi, Mozzarella pishlog\'i, Peperoni kolbasasi, Oregano',
    imageUrl: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=700&q=80' },
  { name: 'Qazi pizza', category: 'Go\'shtli', oldPrice: 90000, newPrice: 78000,
    description: 'Qazi, Mozzarella pishlog\'i, Qo\'ziqorin, Piyoz, Maxsus sous',
    imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=700&q=80' },
  { name: 'Pishloqli', category: 'Klassik', oldPrice: 85000, newPrice: 72000,
    description: 'Mozzarella, Cheddar, Parmezan, Brinza, Qaymoqli sous',
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&q=80' },
];

async function main() {
  const count = await prisma.product.count();
  if (count > 0) { console.log('Baza bo\'sh emas, seed o\'tkazib yuborildi.'); return; }
  await prisma.product.createMany({ data: pizzas });
  console.log('4 ta pizza bazaga yozildi ✅');
}
main().finally(() => prisma.$disconnect());
