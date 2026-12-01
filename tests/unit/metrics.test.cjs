const {test}=require('node:test');const assert=require('node:assert/strict');
const {analyze}=require('../../scripts/metrics/measure.cjs');
test('QA métricas distinguen regex, cadenas, comentarios, funciones y clases reales',()=>{
 const s='// class Fake {}\nconst url="https://x"; // mixed\n\nclass Real { f(){return /a\\/b/.test("x");} }\n';
 const r=analyze(s,'fixture.js');assert.equal(r.PLOC,4);assert.equal(r.CLOC,1);assert.equal(r.NCLOC,2);assert.equal(r.BLOC,1);assert.equal(r.mixed,1);assert.equal(r.classes,1);assert.equal(r.functions,1);
 assert.equal(analyze('','empty.js').PLOC,0);
});

const {classMetrics}=require('../../scripts/metrics/class-metrics.cjs');
function metrics(source) {
 return classMetrics([analyze(source, 'fixture.js')]);
}

test('CK WMC excluye constructor y callbacks; LCOM1 distingue campos compartidos',()=>{
 const [entry]=metrics(`class Example {
  constructor(pool) { if (!pool) throw Error(); this.pool=pool; }
  read() { if (this.pool) return [1].map(x=>x ? 1 : 0); }
  write() { return this.pool.query(); }
  other() { return this.cache; }
 }`);
 assert.equal(entry.methodCount,3);
 assert.equal(entry.WMC,4);
 assert.equal(entry.sharedPairs,1);
 assert.equal(entry.separatePairs,2);
 assert.equal(entry.LCOM1,1);
 assert.equal(entry.DIT,0);
 assert.equal(entry.CBO,0);
});

test('CK DIT y CBO distinguen herencia y tipos propios de bibliotecas',()=>{
 const entries=metrics(`class Base {} class Middle extends Base {} class Leaf extends Middle {
  constructor() { super(); this.base=new Base(); this.external=new Date(); }
  check(x) { return x instanceof Base; }
 }`);
 assert.deepEqual(entries.map(entry=>entry.DIT),[0,1,2]);
 assert.deepEqual(entries.map(entry=>entry.CBO),[0,1,2]);
 assert.deepEqual(entries[2].dependencies,['Base','Middle']);
 assert.equal(metrics('class Unknown extends External {}')[0].DIT,null);
});

test('CK this léxico en flechas, estáticos y métodos auxiliares',()=>{
 const [entry]=metrics(`class Example {
  read() { return [1].map(()=>this.pool); }
  write() { function nested(){ return this.unrelated; } return this.pool; }
  helper() { return this.read(); }
  static create() { return this.factory; }
 }`);
 assert.deepEqual(entry.methods.map(method=>method.fields),[['pool'],['pool'],[],['factory']]);
 assert.equal(entry.LCOM1,1);
 assert.equal(entry.methodCount,4);
});

test('CK métodos de clase anidada no alteran WMC ni campos de la exterior',()=>{
 const entries=metrics(`class Outer { run() { class Inner { nested() { if(this.cache) return 1; } } return this.pool; } }`);
 assert.equal(entries.length,2);
 assert.equal(entries[0].WMC,1);
 assert.deepEqual(entries[0].methods[0].fields,['pool']);
 assert.equal(entries[1].WMC,2);
});

test('CK no inventa profundidades ni dependencias con tipos ambiguos o cíclicos',()=>{
 const rows=[analyze('class Same {}','a.js'),analyze('class Same {} class Other extends Same {}','b.js')];
 const entry=classMetrics(rows)[2];
 assert.equal(entry.DIT,null);
 assert.equal(entry.CBO,0);
 const cycle=metrics('class A extends B {} class B extends A {}');
 assert.ok(cycle.every(type=>type.DIT===null));
});
