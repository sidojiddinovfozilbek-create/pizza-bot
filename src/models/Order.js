const prisma = require('../database/connection');

exports.create = (data) => prisma.order.create({ data });
exports.byUser = (userId) =>
  prisma.order.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
exports.all = () =>
  prisma.order.findMany({ include: { user: true }, orderBy: { createdAt: 'desc' } });
exports.setStatus = (id, status) => prisma.order.update({ where: { id }, data: { status } });
