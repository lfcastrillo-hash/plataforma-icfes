const { Router } = require('express');
const auth = require('../middlewares/verificarToken');
const { role } = require('../middlewares/access');

module.exports = function createRoutes(c) {
  const router = Router();
  router.post('/simulacros', auth, role('estudiante'), c.guardarResultado.bind(c));
  router.get('/simulacros', auth, role('estudiante'), c.obtenerResultados.bind(c));
  return router;
};
