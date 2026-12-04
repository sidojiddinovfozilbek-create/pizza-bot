const prisma = require('../database/connection');

exports.all = () => prisma.product.findMany({ orderBy: { id: 'asc' } });
exports.byIds = (ids) => prisma.product.findMany({ where: { id: { in: ids } } });
exports.create = (data) => prisma.product.create({ data });
exports.update = (id, data) => prisma.product.update({ where: { id }, data });
exports.remove = (id) => prisma.product.delete({ where: { id } });
