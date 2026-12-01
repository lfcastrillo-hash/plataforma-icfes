const { ProgresoRepository } = require('../repositories/progreso.repository');
const v = require('../lib/validation');
const { general, applyAction } = require('../lib/progress');
const {evaluateAnswer,topicKeys}=require('../lib/catalogo-aprendizaje');
const transaction = require('../lib/transaction');

class ProgresoAreasController {
  constructor(pool, progreso = new ProgresoRepository(pool)) {
    this.pool = pool;
    this.progreso = progreso;
  }

  async guardarProgresoArea(req, res) {
   const {area,respuesta,completarTema}=req.body;
   if(!v.AREAS.includes(area) || Object.keys(req.body).some(k=>!['area','respuesta','completarTema','correo'].includes(k))
     || (Object.hasOwn(req.body,'respuesta')===Object.hasOwn(req.body,'completarTema'))){return v.fail(res,400,'Envía una respuesta o una solicitud de completar tema, nunca porcentajes ni aciertos.');}
   const answer=respuesta===undefined?null:evaluateAnswer(area,respuesta);
   if((respuesta!==undefined&&!answer)||(completarTema!==undefined&&topicKeys(area,completarTema).length!==8)){return v.fail(res,400,'Ejercicio, opción o tema inválidos.');}
   try{
    const result=await transaction(this.pool,client=>applyAction(client,req.usuario,area,{answer,...(completarTema!==undefined?{complete:completarTema}:{})}));
    res.json(result);
   }catch(error){if(error.status===409){return v.fail(res,409,error.message);}throw error;}
  }
  async obtenerProgresoAreas(req,res) { res.json({success:true,...await this.progreso.readAreas(req.usuario.id_usuario)}); }
  async obtenerProgresoGeneral(req,res) {
   const progreso=general((await this.progreso.readAreas(req.usuario.id_usuario)).areas);
   res.json({success:true,progreso,simulacro1:progreso>=50,simulacro2:progreso>=75,simulacro3:progreso>=100});
  }
}

module.exports = { ProgresoAreasController };
