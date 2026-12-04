const crypto = require('crypto');
const config = require('../config/default');

function parseInitData(initData) {
  try {
    const p = new URLSearchParams(initData);
    const hash = p.get('hash');
    p.delete('hash');
    const str = [...p.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n');
    const secret = crypto.createHmac('sha256', 'WebAppData').update(config.botToken).digest();
    const calc = crypto.createHmac('sha256', secret).update(str).digest('hex');
    if (calc !== hash) return null;
    return JSON.parse(p.get('user'));
  } catch (e) {
    return null;
  }
}

exports.clientAuth = (req, res, next) => {
  const initData = req.headers['x-init-data'];
  if (!initData && config.devMode) {
    req.tgUser = { id: 111111, first_name: 'Test', last_name: 'Mijoz' };
    return next();
  }
  const user = initData && parseInitData(initData);
  if (!user) return res.status(401).json({ error: 'Telegram orqali kiring' });
  req.tgUser = user;
  next();
};

exports.adminAuth = (req, res, next) => {
  if (req.headers['x-admin-key'] !== config.adminKey) {
    return res.status(401).json({ error: "Parol noto'g'ri" });
  }
  next();
};
