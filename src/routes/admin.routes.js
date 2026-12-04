const router = require('express').Router();
const { adminAuth } = require('../middlewares/auth.middleware');
const a = require('../controllers/adminController');

const wrap = (fn) => (req, res) =>
  fn(req, res).catch((e) => {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi' });
  });

router.use(adminAuth);
router.get('/orders', wrap(a.listOrders));
router.patch('/orders/:id', wrap(a.setOrderStatus));
router.get('/products', wrap(a.listProducts));
router.post('/products', wrap(a.createProduct));
router.put('/products/:id', wrap(a.updateProduct));
router.delete('/products/:id', wrap(a.deleteProduct));

module.exports = router;
