# Métricas de clases implementadas

Fuentes: commit base 995ce815e0bb7dde15c73d302d53712fbff92019; workingTree=true; sourceDirty=true.
SHA-256 de frontend/backend: 4fe65095a7ecaa2a94640acbc0c3453f56426ff96da433252af438bad427ad62.
Medición: 2026-12-01T01:58:54.646Z. Funciones AST (incluye callbacks y constructores): 370.
Clases propias: **7**. Métodos propios sin constructores: **26**.

| Clase | Métodos | WMC | DIT | CBO propio estático | LCOM1 |
|---|---:|---:|---:|---:|---:|
| AuthController | 3 | 17 | 0 | 0 | 0 |
| ClasesController | 11 | 25 | 0 | 0 | 0 |
| PerfilController | 3 | 19 | 0 | 0 | 0 |
| ProgresoController | 3 | 3 | 0 | 1 | 3 |
| ProgresoAreasController | 3 | 13 | 0 | 1 | 1 |
| SimulacrosController | 2 | 25 | 0 | 0 | 0 |
| ProgresoRepository | 1 | 3 | 0 | 0 | 0 |

WMC: suma de complejidades de métodos propios, excluye constructor. DIT: número de ancestros propios (raíz=0; null si no se resuelve). CBO propio estático dirigido: tipos propios de nombre único referidos por new/extends/instanceof; excluye bibliotecas y no infiere tipos de inyección dinámica. LCOM1=max(pares de métodos de instancia sin campos this compartidos - pares con campos compartidos,0); excluye constructor, métodos estáticos y llamadas a otros métodos; incluye this léxico en callbacks flecha.

Los valores son por clase. DIT=0 significa que la clase no hereda de otra; CBO=0 indica que no se detectaron referencias a otras clases propias bajo este criterio.
LCOM1 usa accesos directos a campos; las llamadas a métodos auxiliares no propagan sus campos. No se compara con otras variantes de LCOM.
Los nombres de tipos deben ser únicos en el ámbito medido para resolver CBO/herencia; no se resuelven alias de imports ni dependencias externas o dinámicas.
Las funciones de callbacks siguen en el conteo global y no se convierten en métodos de clase.
Esta medición local AST no acredita una ejecución nueva de SonarQube.

Reproducir: npm run metrics:classes. Se crea una carpeta nueva por ejecución; QA_EVIDENCE_ROOT permite elegir el destino.
