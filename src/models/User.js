const prisma = require('../database/connection');

exports.upsertFromTelegram = (tgUser, phone) => {
  const name = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') || 'Mijoz';
  const telegramId = String(tgUser.id);
  return prisma.user.upsert({
    where: { telegramId },
    update: { name, ...(phone ? { phone } : {}) },
    create: { telegramId, name, phone: phone || null },
  });
};
