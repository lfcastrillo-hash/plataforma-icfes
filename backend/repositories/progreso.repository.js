const v = require('../lib/validation');

class ProgresoRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async readAreas(idUsuario) {
    const result = await this.pool.query('SELECT area,progreso,estado FROM progreso_areas WHERE id_usuario=$1', [idUsuario]);
    const areas = Object.fromEntries(v.AREAS.map(area => [area, 0]));
    const estados = {};
    for (const row of result.rows) {
      if (v.AREAS.includes(row.area)) {
        areas[row.area] = Number(row.progreso);
        estados[row.area] = row.estado;
      }
    }
    return { areas, estados };
  }
}

module.exports = { ProgresoRepository };
