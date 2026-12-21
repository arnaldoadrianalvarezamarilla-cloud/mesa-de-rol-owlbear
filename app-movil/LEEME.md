# App móvil (Android e iOS)

Base de la app para Play Store y App Store. Usa **Capacitor**: la misma hoja web de la extensión
(`hojas.html`) va dentro de una app nativa. Así no hay que mantener dos programas: cada mejora de la
extensión llega también a la app.

> Nombre e ícono son **provisionales** («Mesa de rol», `com.mesaderol.hojas`). Se cambian en
> `capacitor.config.json` y en los proyectos `android/` e `ios/` cuando estén elegidos.
> Ojo: el `appId` no se puede cambiar después de publicar en las tiendas.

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

## Pendiente

1. Nombre, ícono y pantalla de inicio definitivos (`npx @capacitor/assets generate` con el logo en 1024 px).
2. Compras dentro de la app (Google Play Billing y Apple In-App Purchase, por ejemplo con RevenueCat)
   conectadas a la misma cuenta de Supabase, para que Héroe y Leyenda funcionen igual que con Patreon.
3. Volver a la app tras iniciar sesión con Patreon (enlace profundo) y añadir «Iniciar sesión con Apple»
   si se mantiene el inicio con Patreon en iOS.
4. Política de privacidad publicada (las dos tiendas la piden) y capturas para las fichas de tienda.
