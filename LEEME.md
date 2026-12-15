# Mesa de rol: hojas (extensión para Owlbear Rodeo) · prototipo 0.1

Popover dentro de Owlbear con una hoja de personaje armada en el editor de Mesa de rol.
Cada atributo, número o poder tiene botón de tirada.

- Si la sala tiene **Dice+**, la tirada se pide a Dice+ (dados 3D, la ve la mesa) y la extensión
  añade la lectura según el motor (éxito/fallo, éxitos de la reserva, 10+/7–9/6−, grados del d100).
- Si no hay Dice+, tira con el dado interno y avisa a los demás jugadores que tengan la extensión.
- Motores: d20 contra dificultad, reserva de d10, 2d6 estilo Apocalipsis, d100.
- Importa cualquier hoja exportada desde el editor (mismo JSON) o diséñala dentro de Owlbear con «Diseñar hoja».

## Archivos
- `manifest.json`: lo que Owlbear lee al instalar.
- `index.html` + `app.js`: la hoja (interfaz).
- `sheet.js`: reglas puras (fórmulas, notación, interpretación).
- `dice.js`: puente con Dice+ y dado interno.
- `_headers`: permite que Owlbear lea el manifest si se publica en Netlify o Cloudflare Pages.

## Probarla (10 minutos)
1. Publicar la carpeta como web estática. Lo más simple: arrastrar la carpeta a
   https://app.netlify.com/drop (o un repositorio con GitHub Pages).
2. En Owlbear Rodeo: Perfil → Extensions → Add Extension → pegar `https://TU-SITIO/manifest.json`.
3. Crear una sala, activar «Mesa de rol: hojas» y, opcional, «Dice+».
4. Abrir el icono de la hoja arriba a la izquierda y pulsar «Tirar» en un poder.

## Límites del prototipo
- Las hojas se guardan en el navegador; si el navegador lo bloquea (Brave, Safari), en los datos de la sala (máx. ~15 kB).
- No vincula la hoja a una ficha del mapa todavía.
- Probado con un simulador de Owlbear y de Dice+, no dentro de una sala real.
