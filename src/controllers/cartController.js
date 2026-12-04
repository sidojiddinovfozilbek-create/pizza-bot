const bot = require('../core/bot');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const botController = require('./botController');
const { buildCart } = require('./promoController');

exports.getProducts = async (req, res) => res.json(await Product.all());

exports.getMe = async (req, res) => res.json(await User.upsertFromTelegram(req.tgUser));

exports.getMyOrders = async (req, res) => {
  const user = await User.upsertFromTelegram(req.tgUser);
  res.json(await Order.byUser(user.id));
};

exports.quote = async (req, res) => {
  const { items = [], cola = false } = req.body;
  res.json(buildCart(items, await Product.all(), cola));
};

exports.createOrder = async (req, res) => {
  const { items = [], cola = false, phone, location } = req.body;
  if (!phone || String(phone).trim().length < 7) {
    return res.status(400).json({ error: 'Telefon raqamini kiriting' });
  }
  const { lines, total } = buildCart(items, await Product.all(), cola);
  if (!lines.length) return res.status(400).json({ error: "Savatcha bo'sh" });

  const user = await User.upsertFromTelegram(req.tgUser, String(phone).trim());
  const order = await Order.create({ userId: user.id, items: lines, total, location: location || null });
  botController.notifyOrderAccepted(bot, user.telegramId);
  res.json(order);
};
