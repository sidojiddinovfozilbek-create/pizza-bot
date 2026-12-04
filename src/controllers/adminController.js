const Product = require('../models/Product');
const Order = require('../models/Order');

const pickProduct = (b) => ({
  imageUrl: String(b.imageUrl || ''),
  name: String(b.name || ''),
  description: String(b.description || ''),
  oldPrice: parseInt(b.oldPrice) || 0,
  newPrice: parseInt(b.newPrice) || 0,
  category: String(b.category || 'Klassik'),
});

exports.listOrders = async (req, res) => res.json(await Order.all());
exports.setOrderStatus = async (req, res) =>
  res.json(await Order.setStatus(Number(req.params.id), String(req.body.status)));
exports.listProducts = async (req, res) => res.json(await Product.all());
exports.createProduct = async (req, res) => res.json(await Product.create(pickProduct(req.body)));
exports.updateProduct = async (req, res) =>
  res.json(await Product.update(Number(req.params.id), pickProduct(req.body)));
exports.deleteProduct = async (req, res) => {
  await Product.remove(Number(req.params.id));
  res.json({ ok: true });
};
