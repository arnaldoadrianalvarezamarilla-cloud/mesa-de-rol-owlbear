# Rolario: hojas de personaje (extensión para Owlbear Rodeo)

Popover dentro de Owlbear con una hoja de personaje armada en el editor de Rolario.
Cada atributo, número o poder tiene botón de tirada.

- Si la sala tiene **Dice+**, la tirada se pide a Dice+ (dados 3D, la ve la mesa) y la extensión
  añade la lectura según el motor (éxito/fallo, éxitos de la reserva, 10+/7–9/6−, grados del d100).
- Si no hay Dice+, tira con el dado interno y avisa a los demás jugadores que tengan la extensión.
- Motores: d20 contra dificultad, reserva de d10, 2d6 estilo Apocalipsis, d100.
- Importa cualquier hoja exportada desde el editor (mismo JSON) o diséñala dentro de Owlbear con «Diseñar hoja».

## Hojas por sistema (`hojas.html`, pantalla principal)
Copia del prototipo de hojas por sistema (D20 Heroico, D20 Táctico, Pool d10 Sangre/Luna, PbtA 2d6, editor).
Se regenera con `python3 tools/construir-hojas.py RUTA/prototipo/index.html` cuando el prototipo cambie.
Cada botón que tira dados pide esos dados a Dice+ (se ensaya la acción para saber qué dados usa,
se piden a Dice+ y se repite con los valores que salieron).

## Archivos
- `manifest.json`: lo que Owlbear lee al instalar.
- `index.html`: página pública de presentación (instalación, funciones, Patreon).
- `simples.html` + `app.js`: hojas simples (antigua interfaz).
- `sheet.js`: reglas puras (fórmulas, notación, interpretación).
- `dice.js`: puente con Dice+ y dado interno.
- `hojas.html` + `puente.js`: hojas por sistema conectadas a Dice+ y al guardado de la sala.
- `tools/construir-hojas.py`: genera `hojas.html` desde el prototipo.
- `creador.js`: creador de personaje paso a paso y subida de nivel para D20 Heroico (flujo inspirado en Nivel20). Foco actual: 5.ª edición (SRD) hasta nivel 3.
- `deshacer-nivel.js`: «⬇ Quitar nivel» deshace la última subida (multiclase incluida). Un jugador lo pide y queda una solicitud en los datos de la sala (`rodeo.mesaderol.hojas/solicitudes`); el máster (rol GM de Owlbear) la aprueba o rechaza desde su panel y la hoja del jugador aplica el cambio. El máster quita niveles de su hoja sin pedir permiso.
- `fondo.html` / `fondo.js`: segundo plano (`background_url`): avisa al máster de solicitudes nuevas y pone el número de pendientes en el icono, aunque la hoja esté cerrada.
- `srd.js`: especies, trasfondos y las 12 clases (niveles 1–3) de las reglas abiertas SRD 5.2.1 (CC BY 4.0), resumidas con texto propio. `CL_EXTRA` añade a la hoja las 8 clases que el prototipo no traía.
- `srd2014.js`: reglas de 2014 (SRD 5.1, CC BY 4.0): 9 razas con sus bonus, Acólito + trasfondo personalizado y rasgos de clase de nivel 1 a 3. El creador pregunta primero qué versión usar.
- `registro.js`: registro de tiradas compartido por la sala (datos de la sala, últimas 20; las privadas solo las ve quien tira) y pantalla de Créditos y licencia.
- `pestanas.js` + `extension.css`: menú retráctil de sistemas, pestañas por sección y páginas de Armas (tirables con Dice+), Rasgos agrupados por origen, Inventario y Trasfondo, con modo lectura y botón Editar como en Nivel20 (se guardan con la hoja). Si el prototipo cambia sus títulos de sección, ajustar `CONF` en `pestanas.js`.
- `dados-sistema.js`: botón 🎲 de la barra. Guarda un nombre de dado de Dice+ por sistema y lo añade a cada tirada (`1d20{Heroico}`), así Dice+ usa el dado con ese nombre de la bolsa de quien tira. Dice+ no permite que otra extensión cambie su bolsa: cada jugador crea en Dice+ los dados con esos nombres (si no existen, Dice+ usa sus dados activos).
- `cuenta.js` + `config-servidor.js` + `cuenta-lista.html`: menú ☰ → «☁ Cuenta»: inicio de sesión con Patreon, nivel (Aventurero/Héroe/Leyenda) y personajes en la nube. Necesita el servidor de `servidor/` (guía en `servidor/LEEME.md`); mientras `SERVIDOR` esté vacío dice «pronto».
- 0.38 (ideas de otras apps): `token.js` ataque automático (objetivo = ficha seleccionada, resistencias/inmunidades y salvación del monstruo con `mapa.js`, daño automático opcional, barras en Stat Bubbles u Owl Trackers `com.owl-trackers/trackers`); `bestiario.js` dificultad del encuentro (presupuesto SRD 5.2.1, gratis) y plan; `registro.js` filtros y tiradas ocultas del máster; `descanso-grupo.js`; `handouts.js`; `importar.js` (D&D Beyond y PDF rellenable con pdf-lib); `movil.js` + `app.webmanifest` (hoja en el celular, `hojas.html?demo&rol=jugador&movil`); `partidas.js` (cartelera «Buscar grupo», migración `20261220000000_partidas.sql`); homebrew: conjuros propios en la pestaña Conjuros, objetos al inventario, defensas de monstruos.
- 0.39 (mesa táctica): `escala.js` mide el mapa de verdad (modo fichas por defecto: toma el tamaño real de las fichas, para mapas subidos reescalados; también rejilla, mapa o calibración manual) y `distancia()`; `area.js` conjuros de área ★ de punta a punta (plantilla en el mapa, salvaciones de monstruos con defensas, salvación pedida a cada jugador por broadcast `.../salvacion`); `tactica.js` economía de acciones del turno (D.turno, movimiento medido desde el inicio del turno), condiciones que dan ventaja/desventaja y crítico automático, alcance y alcance largo; `favoritos.js` barra de acciones favoritas por personaje; `discord.js` webhook del máster (tiradas y resumen); `agenda.js` próxima sesión con votos (room `.../agenda`); `estadisticas.js` d20 propios gratis y comparación de la mesa ★ (room `.../dados`); `invocaciones.js` compañeros e invocaciones al mapa con PG sincronizados.
- 0.40 (tanda de 16 ideas): `mesa.js` (pestaña 🎲 Mesa del máster: pedir tiradas a todos con CD y prueba de grupo, pasivas en secreto, notas secretas jugador ↔ máster); `grupo.js` (☰ → Grupo: misiones, contactos, cofre común y seguridad con carta X, líneas y velos; clave de sala `rodeo.mesaderol.hojas/grupo`, ≤5 kB); `ausente.js` (prestar la hoja de quien falta, `.../prestamo`); `mundo.js` (pestaña 🌍 Mundo: encuentros al azar por terreno, trampas ocultas en el mapa, viaje y clima con raciones del cofre y calendario del diario); `duraciones.js` (antorchas y conjuros que bajan por ronda del Initiative Tracker, `.../duraciones`); `tarjeta.js` (tarjeta del héroe en PNG y hoja por enlace `hojas.html?demo&ver&p=`); `accesible.js` (tamaño, contraste, daltonismo, letra simple, menos movimiento y atajos); «Invitá a un amigo» en `cuenta.js` + ruta `/amigos` (migración `20261220120000_amigos.sql`).
- 0.41 (skins artísticas de pago): `skins.js` (25 skins: 10 inspiradas en obras de dominio público, 8 de fantasía y 7 de ciencia ficción; variables `--s-*`, fuentes de Google Fonts OFL, prueba gratis de 24 h por skin en `mr-skin-prueba`), `skins-arte.js` (fondos, cabeceras y esquinas en SVG generados por código, sin imágenes de terceros), `skins.css` (reglas comunes, animaciones que respetan «Menos movimiento»). La pantalla del máster sin skin propia, la torre de dados y la tarjeta del héroe siguen la skin. La antigua «Forja de guerra» de la hoja pasa a ser la skin «Forja enana».
- 0.42 (tanda de 10 ideas): `guia.js` (guía de primera vez: recorrido que ilumina cada parte, sale sola una vez por navegador, clave `mr-guia`; `?sin-guia` la evita); `prueba.js` (mesa de prueba: 4 pregenerados de nivel 3, 3 goblins y un lobo, misión/contacto/cofre si el grupo está vacío; `hojas.html?demo&prueba` la arma sola); copia automática en la nube en `cuenta.js` (al ocultar/cerrar la hoja, cada 15 min y al pedir el resumen; mapa personaje local → nube en `mr-nube-mapa` para no pisar a otro personaje); `resumen-mesa.js` (el máster pide el resumen a cada hoja abierta por broadcast `.../resumen-pide` y `.../resumen-r`, suma botín, cofre, misiones y momentos de rol; copiar o mandar al webhook de Discord); `efectoArea` en `efectos.js` (la plantilla se enciende con el elemento del daño al resolver en `area.js`); recompensas de rol en `avance.js` (motivo que queda en la hoja como «Momentos de rol», «Reconocer» sin efecto y puntos de héroe como regla de la casa); `sw.js` + `sinconexion.js` (modo sin conexión: copia de los archivos y aviso «Sin conexión» en la barra); PNJ con hoja en `generadores.js` (clase según el oficio, nivel 1–5, queda como PNJ en «Mis personajes»); `index.html` con estilos, planes actualizados, preguntas y «Probar sin instalar».
- 0.43 (inglés): `idioma.js` traduce en pantalla con el diccionario `idioma-en.js` (textos, `title`/`placeholder`/`aria-label`/`alt`, avisos de Owlbear y ventanas del navegador; `MutationObserver` para lo que cambia). El código y los datos siguen en español. Elección en ☰ → Ajustes → Idioma (clave `mr-idioma`), `?lang=en|es` para probar; la primera vez sigue el idioma del navegador y, si no es español, la zona horaria (países hispanohablantes → español). `idioma-en.js` se genera con `python3 tools/i18n/construir.py` desde `tools/i18n/es.json` + `en/*.tsv` (por índice) + `extra.tsv` (texto español ⇥ inglés; `#` = parte que cambia). Para textos nuevos: añadirlos a `extra.tsv`, reconstruir y revisar con `node tools/i18n/cobertura.mjs tools/i18n/estaticos.json tools/i18n/textos.json`. Ojo: no comparar `textContent` con un texto en español para decidir si repintar (en inglés entra en bucle); guardar el último valor en `dataset`.
- 0.44 (pies o metros): `unidades.js` + `idioma.js`. Las reglas, los datos y los cálculos siguen en metros; al mostrar un texto se pasa a la unidad elegida (5 pies = 1,5 m, 1 milla = 1,5 km), en español o en inglés. Elección en ☰ → Ajustes → Medidas (clave `mr-unidad`), `?unidad=pies|m` para probar; por defecto pies en inglés y metros en español. Los campos numéricos de distancia (velocidad, plantillas) se escriben en la unidad elegida y se guardan en metros. Al leer un alcance escrito a mano, usar `leerEnMetros()` para aceptar también pies. Prueba: `node tools/probar-unidades.mjs`.
- 0.45 (funciones de pago): `variantes.js` (criatura débil, élite o jefe; id `goblin~jefe`, ajustes propios, prueba: `node tools/probar-variantes.mjs`); salvación en grupo en `bestiario.js` (daño con defensas y condición a quien falla); `guion.js` (guion de la sesión del máster, clave local `mr-guion`; usa `mandarHandout()` y los encuentros de las campañas); `cartas.js` + `cartas.html` + `cartas-hoja.js` (cartas para imprimir: conjuros 63 × 88 mm, 9 por hoja, y monstruos, 4 por hoja; los datos viajan en la dirección, después de `#`). Qué es de pago se decide en `premium.js`. Solo Leyenda: `nube-maestro.js` + `sincronia.js` copian guiones y campañas a la cuenta (ruta `/preparacion`, tabla `preparacion`; si dos dispositivos cambian lo mismo se conservan las dos versiones; prueba: `node tools/probar-sincronia.mjs`).
- 0.46: pasan a pago cuatro automatismos del máster (`REGLAS.maestro`: `encuentrosAzar`, `trampas`, `viaje`, `resumenMesa`). Gratis quedan la forma manual, la lista de trampas, quitar o mostrar las que ya están en el mapa y el resumen de cada personaje.
- 0.47: también son de pago la cuenta automática de duraciones (`duracionesAuto`), los envíos a Discord (`discord`) y dar recompensas a todos de un toque (`premiosTodos`). Gratis: «+1 ronda» a mano, copiar el resumen o el aviso de la próxima sesión, y las recompensas jugador por jugador.
- 0.48 (estrenos): `estrenos.js` guarda cinco tandas ya hechas que se publican de a una (`monstruos`, `guion`, `mundo`, `discord`, `comunidad`). En `false` no salen en menús ni en la página; para estrenar, pasar la tanda a `true`, subir la versión y correr `tools/versionar.py`. El grupo de prueba las ve todas con el código de `estrenos.js` en ☰ → Créditos (se guarda por navegador, clave `mr-pruebas`). En `index.html`, `data-estreno` se muestra al estrenar y `data-antes` se oculta. Prueba: `node tools/probar-estrenos.js`.
- `_headers`: permite que Owlbear lea el manifest si se publica en Netlify o Cloudflare Pages.

## Probarla (10 minutos)
1. Publicar la carpeta como web estática. Lo más simple: arrastrar la carpeta a
   https://app.netlify.com/drop (o un repositorio con GitHub Pages).
2. En Owlbear Rodeo: Perfil → Extensions → Add Extension → pegar `https://TU-SITIO/manifest.json`.
3. Crear una sala, activar «Rolario: hojas de personaje» y, opcional, «Dice+».
4. Abrir el icono de la hoja arriba a la izquierda y pulsar «Tirar» en un poder.

## Límites del prototipo
- Las hojas se guardan en el navegador; si el navegador lo bloquea (Brave, Safari), en los datos de la sala (máx. ~15 kB).
- No vincula la hoja a una ficha del mapa todavía.
- Probado con un simulador de Owlbear y de Dice+, no dentro de una sala real.

## Vista previa fuera de Owlbear
Abrir `hojas.html?demo` en un navegador: usa un Owlbear simulado (sin Dice+, guarda en el navegador). Por defecto eres máster; `hojas.html?demo&rol=jugador` en otra pestaña simula a un jugador (los datos de sala se comparten entre pestañas).

## Créditos y licencia

Las reglas de 2014 incluyen material del System Reference Document 5.1 («SRD 5.1») de Wizards of the Coast LLC, https://dnd.wizards.com/resources/systems-reference-document, bajo la misma licencia CC BY 4.0.

Esta obra incluye material del System Reference Document 5.2.1 («SRD 5.2.1») de Wizards of the Coast LLC, disponible en https://www.dndbeyond.com/srd. El SRD 5.2.1 se publica bajo la licencia Creative Commons Reconocimiento 4.0 Internacional, https://creativecommons.org/licenses/by/4.0/legalcode. Texto resumido y adaptado; sin afiliación con Wizards of the Coast. La misma nota aparece en la extensión (menú ☰ → Créditos y licencia).
