const path = require('path');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const config = require('./config/default');
const bot = require('./core/bot');
const registerBot = require('./routes/bot.routes');

const app = express();
app.use(cors());

registerBot(bot);
// Bitta xabardagi xato butun serverni yiqitmasligi uchun
bot.catch((err, ctx) => console.error('Bot xatosi (update ' + ctx.update?.update_id + '):', err.message));

// Server tashqi manzili. Render buni RENDER_EXTERNAL_URL orqali o'zi beradi.
// Manzil bo'lsa bot webhook rejimida ishlaydi (Telegram xabarlarni o'zi yuboradi),
// bo'lmasa (kompyuterda) avvalgidek polling rejimida.
const publicUrl = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');
const useWebhook = publicUrl.startsWith('https://');

async function setupWebhook() {
  const secret =
    process.env.WEBHOOK_SECRET ||
    crypto.createHash('sha256').update(String(config.botToken)).digest('hex').slice(0, 32);
  app.use(
    await bot.createWebhook({
      domain: publicUrl,
      path: `/telegram/${secret}`,
      secret_token: secret,
    })
  );
  console.log(`  Bot webhook: ${publicUrl}/telegram/***`);
}

async function main() {
  if (useWebhook) await setupWebhook();

  app.use(express.json());
  app.get('/health', (req, res) => res.json({ ok: true }));
  app.use('/api/client', require('./routes/client.routes'));
  app.use('/api/admin', require('./routes/admin.routes'));
  app.use('/admin', express.static(path.join(__dirname, '../admin/dist')));
  app.use(express.static(path.join(__dirname, '../miniapp/dist')));

  app.listen(config.port, () => {
    console.log('Server ishga tushdi:');
    console.log(`  Mini App:    http://localhost:${config.port}`);
    console.log(`  Admin Panel: http://localhost:${config.port}/admin`);
  });

  if (!useWebhook) {
    bot.launch().catch((e) => console.error('Bot xatosi:', e.message));
    process.once('SIGINT', () => bot.stop('SIGINT'));
    process.once('SIGTERM', () => bot.stop('SIGTERM'));
  }

  if (config.webAppUrl.startsWith('https://')) {
    bot.telegram
      .setChatMenuButton({
        menuButton: { type: 'web_app', text: '🍕 Buyurtma', web_app: { url: config.webAppUrl } },
      })
      .catch(() => {});
  }
}

main().catch((e) => {
  console.error('Ishga tushishda xato:', e.message);
  process.exit(1);
});
