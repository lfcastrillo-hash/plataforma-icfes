const fs = require('node:fs');
const path = require('node:path');
const { measure } = require('./measure.cjs');

const report = measure();
const output = process.env.QA_EVIDENCE_ROOT || path.join('evidencias', 'metricas', 'clases-' + new Date().toISOString().replace(/[:.]/g, '-'));
fs.mkdirSync(output, { recursive: true });
const classes = report.classMetrics;
const summary = { date: report.date, commit: report.commit, workingTree: report.workingTree,
  sourceDirty: report.sourceDirty, sourceSha256: report.sourceSha256, scope: report.scope,
  exclusions: report.exclusions, criteria: report.classCriteria, totals: report.totals, classes };
fs.writeFileSync(path.join(output, 'clases.json'), JSON.stringify(summary, null, 2) + '\n');
const columns = ['file', 'name', 'methodCount', 'WMC', 'DIT', 'CBO', 'LCOM1'];
fs.writeFileSync(path.join(output, 'clases.csv'), columns.join(',') + '\n'
  + classes.map(entry => columns.map(key => JSON.stringify(entry[key])).join(',')).join('\n') + '\n');
const markdown = `# Métricas de clases implementadas

Fuentes: commit base ${report.commit}; workingTree=${report.workingTree}; sourceDirty=${report.sourceDirty}.
SHA-256 de frontend/backend: ${report.sourceSha256}.
Medición: ${report.date}. Funciones AST (incluye callbacks y constructores): ${report.totals.functions}.
Clases propias: **${report.totals.classes}**. Métodos propios sin constructores: **${classes.reduce((sum, entry) => sum + entry.methodCount, 0)}**.

| Clase | Métodos | WMC | DIT | CBO propio estático | LCOM1 |
|---|---:|---:|---:|---:|---:|
${classes.map(entry => `| ${entry.name} | ${entry.methodCount} | ${entry.WMC} | ${entry.DIT ?? 'No resuelto'} | ${entry.CBO} | ${entry.LCOM1} |`).join('\n')}

${report.classCriteria}

Los valores son por clase. DIT=0 significa que la clase no hereda de otra; CBO=0 indica que no se detectaron referencias a otras clases propias bajo este criterio.
LCOM1 usa accesos directos a campos; las llamadas a métodos auxiliares no propagan sus campos. No se compara con otras variantes de LCOM.
Los nombres de tipos deben ser únicos en el ámbito medido para resolver CBO/herencia; no se resuelven alias de imports ni dependencias externas o dinámicas.
Las funciones de callbacks siguen en el conteo global y no se convierten en métodos de clase.
Esta medición local AST no acredita una ejecución nueva de SonarQube.

Reproducir: npm run metrics:classes. Se crea una carpeta nueva por ejecución; QA_EVIDENCE_ROOT permite elegir el destino.
`;
fs.writeFileSync(path.join(output, 'clases.md'), markdown);
console.table(classes.map(entry => Object.fromEntries(columns.map(key => [key, entry[key]]))));
console.log(`Clases: ${report.totals.classes}; funciones AST: ${report.totals.functions}. Reportes: ${output}`);
