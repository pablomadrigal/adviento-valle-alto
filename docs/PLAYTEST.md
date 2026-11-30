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

3. El juego ya viene recortado para caber en unos **22–25 minutos**, con 4 pasos por vela. Los pasos que quedaron fuera siguen en `src/content/velas.ts` marcados con `off: true`.
   - **Si sobra tiempo,** quiten `off: true` de alguno. Los mejores candidatos son `v2-dentro` (en el foco: lo que me quitó la paz por dentro) y `v1-esperanza`.
   - **Si todavía falta tiempo,** pongan `off: true` primero a `v4-oracion` y después a `v1-dios`.
   - Los tiempos de plática (`talk.seconds`) son de 30 segundos por persona y de 60 cuando contestan juntos.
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
