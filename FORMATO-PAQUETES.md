# Formato de compendios (paquetes) · `mesa-de-rol.paquete` v1

Un compendio es un archivo `.json` que cualquiera puede crear, compartir e importar desde
**☰ → 📚 Biblioteca de compendios**. La extensión solo trae de serie las reglas abiertas
(SRD 5.1 y SRD 5.2.1). Comparte solo contenido propio o con una licencia que lo permita.

Ejemplo completo: [`ejemplos/compendio-ejemplo.json`](ejemplos/compendio-ejemplo.json).

## Cabecera

| Campo | Qué es |
|---|---|
| `formato` | Siempre `"mesa-de-rol.paquete"` |
| `version` | `1` |
| `id` | Identificador único (si se repite, «Actualizar» reemplaza la versión anterior) |
| `nombre`, `autor`, `descripcion` | Lo que muestra la tarjeta |
| `edicion` | `"2024"`, `"2014"` o `"ambas"`: en qué versión de reglas aparece en el creador |
| `licencia` | Texto libre (p. ej. «Contenido propio», «CC BY 4.0») |

## Contenido (todas las listas son opcionales)

Las habilidades usan estas claves: `acro atle arca enga hist insi inti inve medi natu perc pers reli mano sigi supe`.
Las características: `fue des con int sab car`. Los rasgos son pares `["Nombre", "Descripción"]`.

- **`especies`**: `{ n, d, m, r: [rasgos], bon: {sab: 2, con: 1} }`. `m` es el resumen corto; `bon` se usa con las reglas 2014. Opcionales: `libres` (+1 a elegir), `sk`, `skExtra`, `pgExtra`.
- **`trasfondos`**: `{ n, d, ab: [3 características], sk: [2 habilidades], dote, doteD, eq: [equipo] }`.
- **`clases`**: objeto `{ clave: {...} }` con `n, d, dg (6/8/10/12), elige, sk, armas: [["Nombre","des","1d6","tipo"]], eq, niveles: {"1": [rasgos], "2": [...], "3": [...]}, subclaseNivel`, y `hoja` para la hoja jugable: `{ saves: ["con","sab"], ca: "11+des" | 16, cast: "sab", slots: "medio" | "pacto", acts: [...] }`. Las acciones (`acts`) siguen el formato de la hoja: `{ n, t: "ataque"|"salv"|"cura"|"auto"|"efecto", ab, d, lv, sv, mitad, mod, arma, desc }`. La clave no puede ser una clase del SRD.
- **`subclases`**: `{ clase: "guerrero", n, d, niveles: {"3": [rasgos]} }`. Se eligen en el nivel en que la clase gana su subclase y reemplazan a la del SRD.
- **`dotes`**: `{ n, tipo, req, d }`.
- **`conjuros`**: `{ n, nivel (0 = truco), escuela, clases: [], tiempo, alcance, duracion, d, tirada: "2d8", salv: "des" }`.
- **`monstruos`**: `{ n, tipo, vd, ca, pg, vel, ab: {fue..car}, d, rasgos: [rasgos], acciones: [{ n, ataque: 4, dano: "2d4+2", d }] }`.
- **`objetos`**: `{ n, tipo, d }`.

Especies, trasfondos, clases y subclases aparecen en el creador de personaje. Dotes, conjuros,
monstruos y objetos se consultan (y se tiran) en la pestaña **Compendio** de la Biblioteca.

## Compartir

- **Archivo**: «Compartir» descarga el `.json` (y copia su texto). Se pasa por Discord y se importa con «Añadir → Archivo».
- **Enlace**: sube el `.json` a GitHub (o un Gist) y comparte el enlace «Raw»; se importa con «Añadir → Enlace».
- Los compendios se guardan en el navegador de cada jugador (no en la sala).
