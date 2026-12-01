const { Router } = require('express');
const auth=require('../middlewares/verificarToken');

module.exports = function createRoutes(c) {
  const router = Router();
  router.post('/registro',c.registrar.bind(c));router.post('/login',c.login.bind(c));router.post('/logout',auth,c.logout.bind(c));
  return router;
};
