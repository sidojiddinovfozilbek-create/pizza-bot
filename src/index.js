const path = require('path');
const express = require('express');
const cors = require('cors');
const config = require('./config/default');
const bot = require('./core/bot');
const registerBot = require('./routes/bot.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/client', require('./routes/client.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/admin', express.static(path.join(__dirname, '../admin/dist')));
app.use(express.static(path.join(__dirname, '../miniapp/dist')));

app.listen(config.port, () => {
  console.log('Server ishga tushdi:');
  console.log(`  Mini App:    http://localhost:${config.port}`);
  console.log(`  Admin Panel: http://localhost:${config.port}/admin`);
});

registerBot(bot);
bot.launch().catch((e) => console.error('Bot xatosi:', e.message));
if (config.webAppUrl.startsWith('https://')) {
  bot.telegram
    .setChatMenuButton({
      menuButton: { type: 'web_app', text: '🍕 Buyurtma', web_app: { url: config.webAppUrl } },
    })
    .catch(() => {});
}

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
