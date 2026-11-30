# Prueba y publicación

## Prueba con cronómetro (jueves o viernes)

1. Jueguen el juego completo con dos celulares a la mano: en uno juegan y en el otro llevan el tiempo.
2. Anoten cuánto dura cada vela, contando desde la pantalla de introducción hasta que se enciende la vela:

| Vela | Minutos |
|------|---------|
| 1 · Esperanza | |
| 2 · Paz | |
| 3 · Alegría | |
| 4 · Amor (hasta la tarjeta) | |
| **Total** | |

3. Si el total pasa de **25 minutos**, quiten pasos opcionales en `src/content/velas.ts`. Se pueden borrar o comentar los pasos que tienen `essential: false`; la lista completa está en `PASOS_PRUEBA`. Este orden de recorte cuesta poco:
   - `v3-plan` y `v3-risa`: preguntas de adivinar de la alegría
   - `v1-esperanza`
   - `v2-silencio`: el momento de silencio de la paz
   - `v4-necesidad`: ordenar lo que necesitan

   Los tiempos de plática (`talk.seconds`, hoy 30 segundos por persona) también se pueden bajar a 20.
4. Corran `npm test` después de cualquier cambio. Las pruebas avisan si algo quedó roto, por ejemplo una vela sin luz o sin encendido.

## Publicar

**Vercel (recomendado):** importen el repo en https://vercel.com/new. Detecta Vite solo y no hay nada que configurar. Cada push a `main` se publica automáticamente.

**GitHub Pages:** como el build usa rutas relativas (`base: './'`), también funciona desde Pages. Activen Settings → Pages → GitHub Actions y usen el flujo estándar de Vite.

## QR para el domingo

Con la URL final, generen el QR en cualquier generador; por ejemplo, Chrome tiene "Compartir → Crear código QR". Proyéctenlo en grande mientras el guía da la bienvenida.

## Antes de la reunión

- Ábranlo una vez en un iPhone y en un Android para confirmar que la vela se enciende con dos dedos. Si no prende, el juego ofrece hacerlo por turnos.
- La música de fondo la pone el guía en el salón.
- La carta de Nochebuena se escribe en casa. Recuérdenles en el cierre que la manden antes del 24.
