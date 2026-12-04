require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  botToken: process.env.BOT_TOKEN,
  webAppUrl: process.env.WEBAPP_URL || '',
  adminKey: process.env.ADMIN_KEY || 'admin123',
  devMode: process.env.DEV_MODE === 'true',
  colaPrice: 5000,
  // Aksiyalar (nomi bo'yicha, kichik harflarda qidiriladi)
  promos: {
    bundle: { match: 'peperoni', qty: 3, price: 140000 }, // 3 ta Peperoni = 140 000
    freeItem: { minPizzas: 2, gift: 'margarita' },        // 2 ta pizza -> 1 ta Margarita sovg'a
    freeCola: { match: 'qazi' },                           // Qazi pizza -> 1 ta Kola sovg'a
  },
};
