const { Router } = require('express');
const auth=require('../middlewares/verificarToken');
const {ownEmail,role}=require('../middlewares/access');

module.exports = function createRoutes(c) {
  const router = Router();
  const student=[auth,role('estudiante'),ownEmail];
  router.post('/progreso-area',...student,c.guardarProgresoArea.bind(c));
  router.get('/progreso-general/:correo',...student,c.obtenerProgresoGeneral.bind(c));
  router.get('/progreso-areas/:correo',...student,c.obtenerProgresoAreas.bind(c));
  return router;
};
