const router = require('express').Router();
const { clientAuth } = require('../middlewares/auth.middleware');
const c = require('../controllers/cartController');

const wrap = (fn) => (req, res) =>
  fn(req, res).catch((e) => {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi' });
  });

router.use(clientAuth);
router.get('/products', wrap(c.getProducts));
router.get('/me', wrap(c.getMe));
router.get('/orders', wrap(c.getMyOrders));
router.post('/quote', wrap(c.quote));
router.post('/orders', wrap(c.createOrder));

module.exports = router;
