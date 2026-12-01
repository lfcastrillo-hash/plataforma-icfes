const { Router } = require('express');
const auth=require('../middlewares/verificarToken');
const {role}=require('../middlewares/access');

module.exports = function createRoutes(c) {
  const router = Router();
  const teacher=[auth,role('profesor')];
  router.get('/clases',...teacher,c.obtenerClases.bind(c));router.post('/clases',...teacher,c.crearClase.bind(c));
  router.delete('/clases/:id',...teacher,c.eliminarClase.bind(c));
  router.post('/clases/:id_clase/anuncio',...teacher,c.actualizarAnuncio.bind(c));
  router.get('/clases/:id/estudiantes',...teacher,c.obtenerEstudiantesDeClase.bind(c));
  router.post('/inscripciones/agregar',...teacher,c.agregarEstudianteAClase.bind(c));
  router.post('/inscripciones/remover',...teacher,c.removerEstudianteDeClase.bind(c));
  router.get('/estudiantes/buscar',...teacher,c.buscarEstudiante.bind(c));
  router.get('/estudiante/mis-clases',auth,role('estudiante'),c.obtenerClasesDeEstudiante.bind(c));
  router.get('/estudiante/anuncios',auth,role('estudiante'),c.obtenerClasesDeEstudiante.bind(c));
  return router;
};
