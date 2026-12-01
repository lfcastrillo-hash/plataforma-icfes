// Métricas estáticas: solo declaraciones y métodos reales del AST.
const isFunction = node => ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'].includes(node.type);

function visit(node, callback) {
  if (!node || typeof node !== 'object') return;
  if (callback(node) === false) return;
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(child => visit(child, callback));
    else if (value && typeof value === 'object') visit(value, callback);
  }
}

function complexity(node) {
  let value = 1;
  visit(node, child => {
    if (child !== node && (isFunction(child) || ['ClassDeclaration', 'ClassExpression'].includes(child.type))) return false;
    if (['IfStatement', 'ConditionalExpression', 'ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement', 'CatchClause', 'LogicalExpression'].includes(child.type)
      || (child.type === 'SwitchCase' && child.test)) value++;
  });
  return value;
}

function describeClass(node, source) {
  const members = node.body.body.filter(member => member.type === 'MethodDefinition');
  const methodNames = new Set(members.map(member => member.key.name || member.key.value));
  const references = new Set();
  visit(node, child => {
    if (child !== node && ['ClassDeclaration', 'ClassExpression'].includes(child.type)) return false;
    const type = child.type === 'NewExpression' ? child.callee
      : child.type === 'BinaryExpression' && child.operator === 'instanceof' ? child.right : null;
    if (type?.type === 'Identifier') references.add(type.name);
  });
  const superName = node.superClass?.type === 'Identifier' ? node.superClass.name : null;
  if (superName) references.add(superName);
  const methods = members.filter(member => member.kind !== 'constructor').map(member => {
    const fields = new Set();
    visit(member.value, child => {
      // Las flechas conservan this; las funciones tradicionales anidadas no.
      if (child !== member.value && (['FunctionExpression', 'FunctionDeclaration', 'ClassDeclaration', 'ClassExpression'].includes(child.type))) return false;
      if (child.type === 'MemberExpression' && child.object.type === 'ThisExpression') {
        const name = child.computed ? child.property.type === 'Literal' ? child.property.value : null : child.property.name;
        if (name && !methodNames.has(name)) fields.add(name);
      }
    });
    return { name: member.key.name || member.key.value, static: member.static,
      complexity: complexity(member.value), fields: [...fields].sort() };
  });
  const instanceMethods = methods.filter(method => !method.static);
  let shared = 0, separate = 0;
  for (let i = 0; i < instanceMethods.length; i++) {
    for (let j = i + 1; j < instanceMethods.length; j++) {
      if (instanceMethods[i].fields.some(field => instanceMethods[j].fields.includes(field))) shared++;
      else separate++;
    }
  }
  return { name: node.id?.name || '<anónima>', line: source.slice(0, node.start).split('\n').length,
    superName, hasSuperclass: !!node.superClass, references: [...references].sort(), methods,
    methodCount: methods.length, WMC: methods.reduce((sum, method) => sum + method.complexity, 0),
    LCOM1: Math.max(separate - shared, 0), sharedPairs: shared, separatePairs: separate };
}

function classMetrics(rows) {
  const classes = rows.flatMap(row => row.classDetails.map(detail => ({ file: row.file, ...detail })));
  const byName = new Map();
  for (const entry of classes) byName.set(entry.name, [...(byName.get(entry.name) || []), entry]);
  const resolve = name => byName.get(name)?.length === 1 ? byName.get(name)[0] : null;
  function depth(entry, seen = new Set()) {
    if (!entry.hasSuperclass) return 0;
    if (seen.has(entry) || !resolve(entry.superName)) return null;
    const parentDepth = depth(resolve(entry.superName), new Set([...seen, entry]));
    return parentDepth === null ? null : parentDepth + 1;
  }
  return classes.map(entry => {
    const dependencies = entry.references.filter(name => resolve(name) && resolve(name) !== entry);
    return { ...entry, DIT: depth(entry), CBO: dependencies.length, dependencies };
  });
}

module.exports = { complexity, describeClass, classMetrics };
