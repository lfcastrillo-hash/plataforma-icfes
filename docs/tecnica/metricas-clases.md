# Clases implementadas y corrección de la sección 3.2.2

Refactorización local del 30/nov/2026 sobre `main` 995ce81. Las mediciones del árbol
modificado están en [clases.json](../../evidencias/metricas/clases-20261130/clases.json),
[clases.csv](../../evidencias/metricas/clases-20261130/clases.csv) y
[tabla generada](../../evidencias/metricas/clases-20261130/clases.md).
El JSON identifica commit base, árbol modificado y SHA-256 de las fuentes.

## Origen de la cifra del PDF

Se revisó `PrepICFES.pdf` (186 páginas), suministrado por el usuario. Su sección 3.2.2,
pp. 167–168, explica correctamente que no había declaraciones de clases propias:
las 357 funciones incluían callbacks y funciones de módulos, no métodos de clases.
El diagrama de pp. 35–36 representa nueve elementos conceptuales de dominio;
el documento aclara que no son un inventario de clases JavaScript implementadas.
Las clases CSS y los salones de profesores tampoco son clases de programación.

La medición de `main` 995ce81 reproduce los totales del PDF: 68 archivos, 18.737 PLOC,
17.276 NCLOC, 317 CLOC, 1.144 BLOC, 357 funciones y cero clases. El PDF atribuye su
medición a 2a59fba; la coincidencia de cifras no convierte ambas revisiones en un mismo commit.

## Cambio implementado

Se transformaron los cinco controladores existentes en clases y se extrajo
`SimulacrosController` de las funciones que estaban dentro del router de simulacros.
`ProgresoRepository` concentra la consulta por ID compartida por los dos controladores
de progreso, eliminando la dependencia entre archivos de controladores.

Los constructores reciben el pool; `createApp` crea instancias para cada aplicación.
Las rutas enlazan los métodos mediante `bind`, manteniendo el contexto de instancia
y los contratos HTTP. Los controles de acceso y transacciones siguen en sus recorridos.
Las utilidades y el frontend mantienen su organización funcional.

```mermaid
classDiagram
  class AuthController {
    pool
    registrar()
    login()
    logout()
  }
  class ClasesController {
    pool
    crearClase()
    obtenerClases()
    inscription()
  }
  class PerfilController {
    pool
    obtenerPerfil()
    actualizarPerfil()
    obtenerFoto()
  }
  class SimulacrosController {
    pool
    guardarResultado()
    obtenerResultados()
  }
  class ProgresoController {
    pool
    progreso
    obtenerProgreso()
    guardarProgreso()
    obtenerRanking()
  }
  class ProgresoAreasController {
    pool
    progreso
    guardarProgresoArea()
    obtenerProgresoAreas()
    obtenerProgresoGeneral()
  }
  class ProgresoRepository {
    pool
    readAreas(idUsuario)
  }
  ProgresoController --> ProgresoRepository
  ProgresoAreasController --> ProgresoRepository
```

El diagrama resume operaciones; el inventario completo por clase está en el JSON.
Las siete clases son componentes del backend, distintos de las nueve entidades conceptuales
del PDF. No se añadió una jerarquía de herencia: DIT=0 describe el diseño implementado.

## Texto para actualizar 3.2.2

> La versión refactorizada implementa siete clases propias en el backend: seis
> controladores HTTP y un repositorio de progreso. Sus 26 métodos propios, sin
> constructores, se identifican mediante el AST. El conteo global registra 370
> funciones, incluidos callbacks y constructores; no equivale al número de métodos.
> Las métricas se calculan por clase con las convenciones siguientes.

| Clase | Métodos sin constructor | WMC | DIT | CBO propio estático | LCOM1 |
|---|---:|---:|---:|---:|---:|
| AuthController | 3 | 17 | 0 | 0 | 0 |
| ClasesController | 11 | 25 | 0 | 0 | 0 |
| PerfilController | 3 | 19 | 0 | 0 | 0 |
| ProgresoController | 3 | 3 | 0 | 1 | 3 |
| ProgresoAreasController | 3 | 13 | 0 | 1 | 1 |
| SimulacrosController | 2 | 25 | 0 | 0 | 0 |
| ProgresoRepository | 1 | 3 | 0 | 0 | 0 |

WMC suma complejidad ciclomática de métodos propios, excluyendo constructor y decisiones
de funciones anidadas. DIT cuenta ancestros propios (raíz=0; no resuelto=null).
CBO se limita a clases propias con nombres únicos referidas mediante `new`, `extends`
o `instanceof`: no cuenta `pg.Pool` ni otras bibliotecas, y no infiere tipos dinámicos
ni alias de imports. Es una medida estática explícita, no el total de dependencias de módulos.

LCOM1=max(pares sin campos compartidos − pares con campos compartidos, 0). Se comparan
métodos de instancia sin constructor, usando campos `this` directos y el `this` léxico
de callbacks flecha. Las llamadas a métodos auxiliares no propagan sus campos.
Por eso los métodos que usan dependencias distintas pueden producir LCOM1 positivo;
el valor no demuestra por sí solo un defecto. No se mezcla con otras variantes de LCOM.

## Consistencia del documento

Al actualizar el PDF, revisar también:

- Página 8: arquitectura del backend, ahora con instancias de controladores.
- Páginas 35–36: conservar el modelo conceptual y acompañarlo con las clases implementadas.
- Páginas 166–167: nueva versión, ámbito y totales de tamaño (70 archivos, 18.849 PLOC,
  17.360 NCLOC, 317 CLOC, 1.172 BLOC; densidad 1,79 %).
- Páginas 167–168: sustituir la no aplicabilidad general por la tabla y sus convenciones.
- Conclusiones: separar la medición histórica de 357 funciones de la nueva medición.
- Evidencias de pruebas y SonarQube: atribuir cada resultado a su propia ejecución.

El PDF se utilizó como referencia; este archivo prepara el contenido técnico para su actualización.

## Verificación y reproducción

`npm run test:coverage`: 114 pruebas Node de unidad/integración aprobadas, cero fallidas
y cero omitidas, con PostgreSQL WASM aislado y HTTP local.
`npm run test:e2e`: 16 comprobaciones aprobadas entre Chrome y Edge, sin mocks de red.
El resumen público está en [validacion.json](../../evidencias/metricas/clases-20261130/validacion.json).
Los reportes completos se conservaron localmente en `.qa-private/clases-20261130/`.
Estos resultados corresponden a las suites Node del repositorio, no a las capturas Jest históricas del PDF.

`npm run metrics:classes` genera una carpeta nueva con JSON, CSV y Markdown.
`QA_EVIDENCE_ROOT` permite seleccionar otro destino. La medición local no acredita
un análisis nuevo ni un Quality Gate de SonarQube para esta refactorización.
