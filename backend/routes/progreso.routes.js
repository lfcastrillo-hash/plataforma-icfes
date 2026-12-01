const { Router } = require('express');
const auth=require('../middlewares/verificarToken');
const {ownEmail,role}=require('../middlewares/access');

module.exports = function createRoutes(c) {
  const router = Router();
  router.post('/progreso',auth,role('estudiante'),ownEmail,c.guardarProgreso.bind(c));
  router.get('/progreso/:correo',auth,role('estudiante'),ownEmail,c.obtenerProgreso.bind(c));
  router.get('/ranking',auth,role('profesor'),c.obtenerRanking.bind(c));
  return router;
};
