const router   = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const v        = require('../validators/board');
const ctrl     = require('../controllers/board');

router.use(requireAuth); // all board routes require auth

router.post('/',               validate(v.createBoard), ctrl.create);
router.get ('/',                                        ctrl.list);
router.get ('/:roomId/ops',                             ctrl.getOps);

module.exports = router;
