# Servidor de Rolario (cuentas, nube y Patreon)

La extensión sigue siendo una web estática en GitHub Pages. Este servidor añade lo que una web
estática no puede hacer sola:

- **Cuentas**: cada persona inicia sesión con su cuenta de Patreon (no hay contraseñas propias).
- **Nivel de suscripción**: Aventurero (gratis), Héroe (3 USD) y Leyenda (6 USD), según lo que pague en Patreon.
- **Personajes en la nube**: guardar y cargar personajes desde cualquier sala o dispositivo
  (Aventurero 3, Héroe 25, Leyenda 200; se cambia en `supabase/functions/api/niveles.ts`).
- **Altas y bajas automáticas**: Patreon avisa al servidor (webhook) cuando alguien se suscribe,
  cambia de nivel o se da de baja.

Funciona con el **plan gratuito de Supabase** (base de datos Postgres + funciones).

```
Owlbear (extensión, GitHub Pages) ──► Supabase: función «api» ──► base de datos
                                         ▲            │
                         avisos (webhook)│            └─► Patreon (inicio de sesión)
                                       Patreon
```

## Qué es secreto y qué no

| Dato | ¿Secreto? | Dónde va |
|---|---|---|
| Dirección del proyecto (`https://xxxx.supabase.co`) | No | `config-servidor.js` de la extensión |
| Client ID de Patreon | No (pero no hace falta publicarlo) | Secretos de Supabase |
| **Client Secret de Patreon** | **Sí** | Solo en Secretos de Supabase |
| **Secreto del webhook de Patreon** | **Sí** | Solo en Secretos de Supabase |
| **Clave `service_role` / secret key de Supabase** | **Sí** | No hay que copiarla: Supabase se la da sola a la función |
| Contraseña de la base de datos | **Sí** | Guárdala en tu gestor de contraseñas |

Nunca pegues un dato secreto en el repositorio, en `config-servidor.js` ni en un chat.
Si se filtra, en Patreon o Supabase hay un botón para generar uno nuevo.

---

## Paso 1. Crear el proyecto en Supabase (5 min)

1. Entra en <https://supabase.com> → **Start your project** → inicia sesión con GitHub.
2. **New project**. Nombre: `mesa-de-rol`. Región: la más cercana a tus jugadores
   (para Latinoamérica, *South America (São Paulo)*). Plan: **Free**.
3. Pon una contraseña de base de datos fuerte y guárdala en tu gestor de contraseñas.
4. Cuando termine, copia la **Project URL** (Project Settings → API / Data API).
   Tiene la forma `https://abcdefghijkl.supabase.co`. Esto **no** es secreto.

## Paso 2. Crear las tablas (2 min)

1. En el panel de Supabase: **SQL Editor** → **New query**.
2. Copia todo el contenido de `servidor/supabase/migrations/20261216000000_inicial.sql`, pégalo y pulsa **Run**.
3. En **Table Editor** deberían aparecer `usuarios`, `sesiones`, `personajes` y `eventos_patreon`.

Las tablas tienen RLS activado y sin permisos públicos: solo el servidor puede leerlas.

## Paso 3. Crear la función «api» (5 min)

**Opción A, desde el navegador (sin instalar nada):**

1. **Edge Functions** → **Deploy a new function** → **Via Editor**.
2. Nombre: `api` (exactamente así).
3. Crea dos archivos en el editor, `index.ts` y `niveles.ts`, y pega el contenido de
   `servidor/supabase/functions/api/index.ts` y `servidor/supabase/functions/api/niveles.ts`.
4. **Deploy**.
5. En la función `api` → **Details/Settings**, desactiva **Enforce JWT verification**
   (Verify JWT). La extensión usa sus propias sesiones; si queda activado, todo da error 401.

**Opción B, con la terminal (CLI de Supabase):**

```bash
npm i -g supabase
supabase login
cd servidor
supabase link --project-ref abcdefghijkl     # el código de tu Project URL
supabase db push                              # crea las tablas (en lugar del paso 2)
supabase functions deploy api --no-verify-jwt
```

La dirección del servidor queda así: `https://abcdefghijkl.supabase.co/functions/v1/api`

## Paso 4. Crear el cliente de Patreon (10 min)

Necesitas tu página de creador en Patreon con los niveles **Héroe (3 USD)** y **Leyenda (6 USD)**.

1. Entra en <https://www.patreon.com/portal/registration/register-clients> → **Create Client**.
2. Rellena:
   - **App Name**: Rolario
   - **Description**: Hojas de personaje para Owlbear Rodeo
   - **App Category**: Gaming
   - **Redirect URIs**: `https://abcdefghijkl.supabase.co/functions/v1/api/callback`
     (con tu código; tiene que coincidir letra por letra)
   - **Client API Version**: 2
3. Guarda. Verás **Client ID** y **Client Secret** (este último es secreto).

## Paso 5. Webhook de Patreon (5 min)

1. En <https://www.patreon.com/portal/registration/register-webhooks> añade un webhook con la dirección
   `https://abcdefghijkl.supabase.co/functions/v1/api/webhook`.
2. Marca los avisos: `members:create`, `members:update`, `members:delete`,
   `members:pledge:create`, `members:pledge:update`, `members:pledge:delete`.
3. Copia el **secret** del webhook (es secreto).

## Paso 6. Guardar los secretos en Supabase (3 min)

En Supabase: **Edge Functions** → **Secrets** (o Project Settings → Edge Functions) → añade:

| Nombre | Valor |
|---|---|
| `PATREON_CLIENT_ID` | Client ID del paso 4 |
| `PATREON_CLIENT_SECRET` | Client Secret del paso 4 |
| `PATREON_WEBHOOK_SECRET` | secret del paso 5 |

Opcionales:

| Nombre | Para qué |
|---|---|
| `PATREON_CAMPAIGN_ID` | Solo cuenta tu campaña (por si un día tienes varias). |
| `PATREON_TIERS_HEROE`, `PATREON_TIERS_LEYENDA` | Ids de tus niveles de Patreon, separados por comas. Si no los pones, el nivel se decide por lo que paga: desde 3 USD Héroe, desde 6 USD Leyenda. |
| `PATREON_ADMIN_IDS` | Tu id de usuario de Patreon: siempre serás Leyenda (para probar). |
| `ORIGEN_PERMITIDO` | `https://arnaldoadrianalvarezamarilla-cloud.github.io` para que solo tu extensión pueda llamar al servidor. |
| `PAGINA_FIN` | Página que se ve al terminar el inicio de sesión (por defecto `cuenta-lista.html` de GitHub Pages). |

## Paso 7. Conectar la extensión (2 min)

1. En el repositorio, edita `config-servidor.js`:
   ```js
   export const SERVIDOR = "https://abcdefghijkl.supabase.co/functions/v1/api";
   export const PATREON = "https://www.patreon.com/TU-PAGINA";
   ```
2. Publica (commit a `main`). En Owlbear, el menú ☰ muestra **☁ Cuenta y personajes en la nube**.

## Paso 8. Probar

1. En Owlbear: ☰ → **Cuenta** → **Iniciar sesión con Patreon** → autoriza en la pestaña que se abre.
2. Vuelve a Owlbear: en unos segundos aparece tu nombre y tu nivel.
3. **Guardar el personaje actual** → aparece en la lista. Ábrelo desde otra sala o navegador con **Cargar**.
4. Para probar altas y bajas: en el portal de webhooks de Patreon hay un botón para enviar avisos de prueba.
   Se ven en la tabla `eventos_patreon` y en **Edge Functions → api → Logs**.

---

## Cómo funciona el inicio de sesión (para revisar la seguridad)

La extensión vive dentro de un iframe de Owlbear, donde las cookies de terceros suelen estar
bloqueadas (Brave, Safari). Por eso no usa cookies:

1. La extensión genera un secreto aleatorio **S** y calcula su huella `sha256(S)`.
2. Abre `…/api/login?estado=<huella>` en una pestaña: el servidor redirige a Patreon con esa huella como `state`.
3. Patreon vuelve a `…/api/callback`. El servidor lee quién es y su membresía, guarda la cuenta y crea
   una sesión cuyo identificador es la huella. El token de Patreon **no** se guarda.
4. La extensión pregunta `…/api/yo` con `Authorization: Bearer S` cada 2,5 s hasta que la sesión existe.
   S nunca pasa por Patreon ni por la URL; en la base solo está su huella.
5. La sesión dura 90 días. Se guarda en el navegador (nunca en los datos de la sala, que ven los demás).


## Modelo premium: mesa desbloqueada por su máster (como Foundry)

Reglas en un solo archivo: `premium.js` (`REGLAS`). Resumen:

| | Aventurero | Héroe | Leyenda |
|---|---|---|---|
| Jugar y subir de nivel | hasta el nivel 10 | desbloquea **su mesa** más allá del 10 | ídem |
| Personajes (nube y en el navegador) | 3 | 25 | 200 |
| Descargar `.json` | no | sí | sí |
| Estilos extra, logros extra | no | sí | sí |
| Herramientas de máster (oneshots, plantillas…) | no | sí | sí |

Cómo se desbloquea una mesa: el máster con Héroe o Leyenda abre su sala con sesión iniciada y la extensión
pide al servidor `POST /sala` un **permiso firmado** (ECDSA P-256, dura 7 días, atado al id de la sala) que deja
en los datos de la sala. Cada jugador lo comprueba con la clave pública (`GET /clave`). La clave privada la crea
la función sola la primera vez y vive en la tabla `claves_firma` (solo accesible con la clave del servidor).

Mientras `PREMIUM_ABIERTO = true` en `config-servidor.js` todo es gratis para todos (período de prueba).
Es una barrera de honor: la extensión es una web pública. Lo que protege de verdad el servidor es la nube y la firma.

**Al actualizar el servidor:** ejecutar en el SQL Editor las migraciones nuevas (`20261216170000_sugerencias.sql`, `20261220120000_amigos.sql`,
`20261217000000_firma_sala.sql`) y volver a publicar la función `api` (ahora son tres archivos: `index.ts`,
`niveles.ts`, `firma.ts`).

## Archivos

- `supabase/migrations/20261216000000_inicial.sql`: tablas.
- `supabase/migrations/20261222000000_preparacion.sql`: guiones y campañas del máster (Leyenda), ruta `/preparacion`. Hay que correrla antes de volver a desplegar `api`.
- `supabase/functions/api/index.ts`: rutas (login, callback, yo, salir, personajes, webhook).
- `supabase/functions/api/niveles.ts`: reglas de niveles y lectura de Patreon (sin dependencias).
- `supabase/functions/api/firma.ts` y `sala_test.ts`: permiso firmado de sala premium.
- `supabase/functions/api/niveles_test.ts`: pruebas (`deno test -A supabase/functions/api/niveles_test.ts`).
- En la extensión: `config-servidor.js`, `cuenta.js` y `cuenta-lista.html`.

## Más adelante

- Cobro sin Patreon (Mercado Pago, Stripe): otra ruta de webhook que ponga el mismo campo `nivel`.
- Funciones de pago dentro de la extensión: leer `nivel` de `/yo` y mostrar u ocultar (por ejemplo, PDF o compendios propios ilimitados).
- Revisar las condiciones de Patreon sobre beneficios de software antes de lanzar.
