# Mantener Rolario sin ayuda

Rolario no usa Claude para funcionar. Depende de cuatro servicios: GitHub (la página), Supabase (cuentas y nube), Patreon (pagos) y Owlbear Rodeo (la mesa).

## Estrenar una tanda de funciones
1. En GitHub, abre `estrenos.js` y toca el lápiz.
2. Cambia `false` por `true` en una sola línea (por ejemplo, `monstruos: true,`).
3. Toca **Commit changes**. En unos 10 minutos la ven todos al volver a abrir Rolario.

Para ocultarla de nuevo, vuelve a poner `false`.

## Volver atrás si una versión salió mal
1. En GitHub, abre **Pull requests → Closed** y entra al último cambio.
2. Toca **Revert** y después **Create pull request**.
3. Toca **Merge pull request**.

## Si fallan las cuentas o la nube
Las hojas siguen funcionando y se guardan en el navegador. Fallan el inicio de sesión, la nube y lo que desbloquea Patreon.
1. Entra a [supabase.com/dashboard](https://supabase.com/dashboard) y abre el proyecto `mesa-de-rol`.
2. Si dice que está pausado, toca **Resume project** y espera unos minutos. Los datos se conservan.

La tarea **Servidor despierto** (pestaña **Actions**) consulta el servidor cada 6 horas para que no se pause. Si falla, GitHub te manda un correo. GitHub apaga estas tareas cuando el repositorio pasa 60 días sin cambios: para encenderla, entra a **Actions → Servidor despierto → Enable workflow**.

## Pedir un arreglo sin Claude Pro
En un chat gratis de Claude, pega el archivo que falla (el nombre suele decir qué hace; la lista está en `LEEME.md`), una captura y tres datos: qué hacías, qué esperabas y qué pasó. Pide el archivo corregido completo y pégalo en GitHub con el lápiz. Cambia un solo archivo por vez y prueba antes de seguir.

## Antes de una partida
1. Abre la sala y comprueba que Rolario carga.
2. Entra en ☰ → Cuenta y comprueba que muestra tu nivel.
3. Pide a los jugadores que terminen con una copia en la nube.
