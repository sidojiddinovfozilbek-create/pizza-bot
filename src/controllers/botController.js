const { Markup } = require('telegraf');
const config = require('../config/default');

const isHttps = () => config.webAppUrl.startsWith('https://');

exports.start = (ctx) => {
  const name = ctx.from.first_name || 'mehmon';
  if (!isHttps()) {
    return ctx.reply(`Salom, ${name}! 🍕\nMini App hali ulanmagan (WEBAPP_URL sozlanmagan).`);
  }
  return ctx.reply(
    `Salom, ${name}! 🍕\nIssiqqina pizzalarni tezkor yetkazamiz. Buyurtma berish uchun pastdagi tugmani bosing.`,
    Markup.inlineKeyboard([Markup.button.webApp('🍕 Buyurtma berish', config.webAppUrl)])
  );
};

exports.fallback = (ctx) => exports.start(ctx);

exports.notifyOrderAccepted = async (bot, telegramId) => {
  try {
    await bot.telegram.sendMessage(
      telegramId,
      "Buyurtmangiz muvaffaqiyatli qabul qilindi! Kuryerimiz tez orada bog'lanadi 🍕"
    );
  } catch (e) {
    console.log("Botdan xabar yuborib bo'lmadi:", e.message);
  }
};
