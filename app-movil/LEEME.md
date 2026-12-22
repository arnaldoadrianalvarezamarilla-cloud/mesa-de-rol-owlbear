# App móvil (Android e iOS)

Base de la app para Play Store y App Store. Usa **Capacitor**: la misma hoja web de la extensión
(`hojas.html`) va dentro de una app nativa. Así no hay que mantener dos programas: cada mejora de la
extensión llega también a la app.

> Nombre: **Rolario** (elegido por Arnaldo el 2026-12-21). ID de la app: `com.rolario.app`; ya no se
> puede cambiar una vez publicada en las tiendas. Ícono y pantalla de inicio salen de `assets/rolario-app.svg` (el logo); si cambia, `npm run iconos`.

## Qué hace la app hoy

Abre la hoja del jugador en modo celular, sin Owlbear (`hojas.html?demo&rol=jugador&movil&app`):
crear y editar personajes, tirar dados (dado propio de la app), descansos, conjuros, inventario,
subir de nivel, imprimir/PDF, y la cuenta en la nube (Supabase) si inicias sesión.

No hay sala de Owlbear, así que no están: dados 3D de Dice+, fichas en el mapa, iniciativa
compartida, efectos de área en el mapa ni la sincronización con el máster.

Dentro de la app se ocultan los enlaces a Patreon (`EN_APP` en `config-servidor.js`): Apple y Google
rechazan apps que mandan a pagar por fuera. El cobro dentro de la app es el siguiente paso.

## Comandos

Necesita Node 24 o más nuevo.

```
cd app-movil
npm install
npm run android   # copia la web a www/ y actualiza el proyecto Android
npm run ios       # lo mismo para iOS
npx cap open android   # abre Android Studio (para probar en un teléfono o emulador)
```

`npm run preparar` copia la web del repositorio a `www/` y mete adentro el SDK de Owlbear y pdf-lib,
para que la app no dependa de cdn.jsdelivr.net.

## Compilar sin Mac

`.github/workflows/app-movil.yml` compila en GitHub en cada cambio (gratis porque el repositorio es público):

- **Android**: deja un APK de prueba en la ejecución (pestaña Actions → la ejecución → Artifacts).
- **iOS**: compila para el simulador sin firmar, solo para comprobar que el proyecto está sano.

Para publicar en iOS sin Mac hacen falta la cuenta de Apple Developer, un certificado de distribución
(.p12) y un perfil de aprovisionamiento. Se pueden generar desde el navegador y subir como secretos
del repositorio; después se añade un paso que firma y sube a TestFlight (o se usa un servicio como
Codemagic o Capawesome Cloud).

## Subir a Google Play

1. Crear la llave de subida una sola vez (guárdala con su contraseña en dos lugares seguros; si se pierde,
   hay que pedirle a Google que la cambie):
   `keytool -genkeypair -v -keystore subida.jks -alias rolario -keyalg RSA -keysize 2048 -validity 10000`
2. Cargar 4 secretos en el repositorio (Settings → Secrets and variables → Actions):
   `ANDROID_KEYSTORE_BASE64` (salida de `base64 -w0 subida.jks`), `ANDROID_KEYSTORE_PASSWORD`,
   `ANDROID_KEY_ALIAS` (`rolario`) y `ANDROID_KEY_PASSWORD`.
3. Actions → App móvil → Run workflow. El trabajo `android-play` deja `app-release.aab` firmado para
   subir a Play Console (Google re-firma con su propia llave: Play App Signing).

La política de privacidad está en `privacidad.html` (se publica en GitHub Pages). Es un borrador:
completar el correo de contacto antes de enviarla.

## Pendiente

1. Compras dentro de la app (Google Play Billing y Apple In-App Purchase, por ejemplo con RevenueCat)
   conectadas a la misma cuenta de Supabase, para que Héroe y Leyenda funcionen igual que con Patreon.
2. Volver a la app tras iniciar sesión con Patreon (enlace profundo) y añadir «Iniciar sesión con Apple»
   si se mantiene el inicio con Patreon en iOS.
3. Política de privacidad publicada (las dos tiendas la piden) y capturas para las fichas de tienda.
