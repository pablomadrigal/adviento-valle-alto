# "Encendamos la esperanza" — dinámica de Adviento para parejas

Documento de diseño · 30 nov 2026 · Pablo (dueño) + Claude

## 1. Intención y porqué

Es una dinámica para la reunión de parejas del grupo católico de Pablo. El tema de la reunión es **la esperanza en el tiempo de Navidad**.

Pablo se inspiró en el juego "Conóceme al Máximo" (amaralmaximo.com/juego). Ese juego usa un solo celular que la pareja se pasa, tiene 6 "tinajas de Caná" que se llenan de vino con cada acierto, preguntas que uno contesta en secreto y el otro adivina, y retos físicos con cronómetro.

Esta versión quiere ir más allá de "¿qué tanto me conoces?". Busca que cada pareja **mire su año juntos con honestidad, también lo difícil, y que siempre termine en la esperanza de la Navidad**. Los dos tienen que participar. Debe sentirse como un juego con mucha interacción, no como un cuestionario.

## 2. Contexto del evento

- Domingo 6 de diciembre de 2026, segundo domingo de Adviento.
- Entre 10 y 15 parejas en el mismo salón.
- **20 a 25 minutos de juego**, más apertura y cierre a cargo de un guía. El total no pasa de unos 30 minutos.
- Formato híbrido:
  1. **El guía abre:** bienvenida, tema y oración breve. Proyecta un QR con la URL.
  2. **Cada pareja juega a su ritmo** en **un solo celular** que se pasan entre los dos.
  3. **El guía cierra** cuando todos terminan. El juego termina en una pantalla de "Esperen al guía".
- El guía no usa la app. No hay pantalla de guía ni control remoto.
- Habrá música suave de fondo en el salón para dar privacidad a las conversaciones. La pone el guía, no la app.

## 3. Objetivos, no-objetivos y anti-objetivos

**Objetivos**
- Que las dos personas participen activamente: hay momentos en secreto de cada uno, revelaciones y acciones que solo funcionan juntos.
- Que la reflexión sobre el año sea profunda, incluidas las heridas, y que siempre desemboque en la esperanza.
- Que el contenido se personalice según lo que la pareja va contestando.
- Que se lleven algo: una tarjeta final con su propósito y una carta de Nochebuena.
- Que sea dinámico: animaciones, revelaciones, cronómetros, tocar la pantalla los dos a la vez.

**No-objetivos**
- Backend, base de datos, cuentas o login.
- Juego simultáneo en dos celulares en tiempo real.
- Pantalla o panel para el guía, y ranking entre parejas.
- Multi-idioma. Solo español de México.

**Anti-objetivos (sería un fracaso aunque funcione)**
- Que se sienta como encuesta o formulario.
- Que una pareja que tuvo un año duro termine expuesta o desanimada. Todo lo difícil debe cerrar en esperanza.
- Que uno solo de los dos juegue mientras el otro mira.
- Que se pase del tiempo y el guía no pueda cerrar.
- Que algo de lo que contestan salga del celular.

## 4. Restricciones

- Solo frontend, desplegado como sitio estático.
- Pensado para celular, en vertical, con Safari iOS y Chrome Android recientes.
- Debe funcionar con la conexión del salón. Después de la primera carga no hace más peticiones.
- La privacidad se cumple por diseño: nada se manda a ningún servidor. Sin analytics. Sin fuentes ni scripts de terceros después de la carga, o con fuentes servidas localmente.
- Entrega lista y probada antes del domingo 6 de diciembre.

## 5. Enfoques considerados

| # | Enfoque | Ventajas | Desventajas |
|---|---------|----------|-------------|
| 1 | **React + Vite + TypeScript, estático (Vercel o GitHub Pages)** | Componentes reutilizables por tipo de interacción. Contenido en un archivo de datos aparte. Animaciones fluidas. Pablo conoce React. | Requiere un paso de compilación. |
| 2 | Un solo archivo HTML con JS puro | Sin compilación y fácil de abrir donde sea. | Con 8 interacciones, personalización y carta sellada se vuelve difícil de mantener y de ajustar a última hora. |
| 3 | React + base de datos en tiempo real (Supabase) | El guía vería el progreso de cada pareja y cada cónyuge podría usar su propio celular. | Necesita backend, contradice la intención de no tenerlo y agrega cosas que pueden fallar el domingo. |

**Elegido: 1** (lo eligió Pablo).

## 6. Hilo conductor: la corona de Adviento

En el orden tradicional de la corona (Pablo pidió no cambiarlo):

| Vela | Color | Tema | Enfoque |
|------|-------|------|---------|
| 1 | Morada | Esperanza | Mirar atrás al año |
| 2 | Morada | Paz | Lo difícil: heridas y perdón |
| 3 | Rosa | Alegría | Lo bueno, gratitud, juego |
| 4 | Morada | Amor | Mirar adelante y propósito |
| Centro | Blanca | Cristo | Se enciende el 24 de diciembre al abrir la carta |

- **La esperanza es el tema de todo**, no solo de la vela 1. Cada vela cierra con una **luz de esperanza**: una frase corta que la pareja escribe junta. Las cuatro se juntan en la tarjeta final.
- La corona está siempre visible arriba. Cada vela se enciende con una animación al terminar su etapa, y al final las cuatro brillan juntas.
- Cada vela dura unos 5 a 6 minutos.

## 7. Patrón de interacción: eligen → se revela → se hablan

Lo eligió Pablo. Cada momento profundo tiene tres pasos:

1. **Eligen** entre opciones predefinidas, casi siempre en secreto y por turnos. Esto es lo que marca la ruta de personalización.
2. **Se revela:** las dos respuestas aparecen juntas con una animación. Que coincidan o no ya es un momento en sí.
3. **Se hablan:** una invitación a platicar con cronómetro, por ejemplo "Cuéntale por qué. 1 minuto cada uno".

Durante el juego solo escriben la **luz de esperanza** de cada vela, que es corta. La carta se escribe en casa.

**Pase de celular:** cuando le toca al otro, aparece una pantalla de "Pásale el celular a {nombre}, ¡sin espiar!" con un botón de "Soy {nombre}". Mientras tanto, la respuesta del primero queda oculta.

### Tipos de interacción (cada uno es un componente)

1. **Opción en secreto:** cartas o botones que eligen por turnos y luego se revelan juntos.
2. **Responde sobre ti y adivina al otro:** cada uno contesta sobre sí mismo y además adivina qué contestó el otro. La revelación muestra los aciertos.
3. **Deslizador en secreto:** por ejemplo de 🌧️ Tormenta a ☀️ Sol, con etiquetas por rango. La revelación muestra los dos puntos lado a lado.
4. **Ordenar arrastrando:** cada uno ordena una lista en secreto y la revelación compara los primeros lugares.
5. **Carta boca abajo:** se voltea con animación y muestra un reto elegido según sus marcas.
6. **Reto con cronómetro:** cuenta regresiva visual, por ejemplo abrazo de 20 segundos o mirarse 30 segundos. Se puede saltar.
7. **Momento de silencio:** la pantalla se oscurece y queda solo la vela con un versículo. Hay una oración breve y un botón de "Amén" para continuar.
8. **Encender con dos dedos:** cada uno pone un dedo en su círculo y los mantienen unos 1.5 segundos hasta que la vela prende. Si un dedo se suelta, se reinicia.
9. **Texto corto:** la luz de esperanza, con frase guía, límite de unos 120 caracteres y escrita juntos.
10. **Elegir propósito:** 3 cartas personalizadas más la opción de escribir uno propio.

## 8. Contenido por vela (borrador aprobado en tono y profundidad; textos finales a revisar por Pablo)

### Vela 1 · Esperanza: mirar atrás
Versículo: "Que el Dios de la esperanza los llene de toda alegría y paz" (Rm 15,13).
1. **El clima del año** (deslizador en secreto). Si los puntos quedan lejos: "¿Qué vivió el otro este año que tú quizá no viste?". → marca `clima: dificil | mixto | bueno`, calculada con el promedio de los dos.
2. **"Donde más te necesité este año fue…"** (opción en secreto): trabajo o dinero · salud · familia · una decisión grande · lo espiritual · el día a día. Revelación y luego "Cuéntale el momento", 1 minuto cada uno. → marca `peso: <tema>` (una por persona).
3. **"¿Dónde estuvo Dios en nuestro año?"** (lo eligen juntos): en una persona · en algo difícil · en una alegría · "honestamente, lo sentimos lejos". → marca `fe: cerca | lejos`.
4. **"Lo que me dio esperanza en nosotros fue…"** (opción en secreto): cómo me cuidaste · cómo perdonaste · cómo trabajaste · cómo rezaste · cómo te reíste conmigo. Revelación y "Dile cuándo".
5. **Reto personalizado** (carta boca abajo). Si `clima = dificil`, con la mano en el hombro del otro: "Gracias por quedarte, aun cuando…". Si no: "Lo que más admiré de ti este año fue…".
6. **Luz de esperanza:** "Aunque este año ___, esperamos ___". Luego se enciende con los dos dedos.

### Vela 2 · Paz: lo difícil
Versículo: "La paz les dejo, mi paz les doy" (Jn 14,27).
1. **"Lo que más nos robó la paz este año"** (opción en secreto): las prisas · el dinero · pleitos que se repiten · la familia · las pantallas · el cansancio · los silencios. Revelación y "¿Lo ves igual? Cuéntale". → marca `ladron: <tema>`.
2. **"Cuando discutimos, yo suelo…"** (responde sobre ti y adivina al otro): me cierro · levanto la voz · me voy · cedo para no pelear · insisto hasta ganar. Luego: "¿Qué necesitas de mí en ese momento?".
3. **Reto del perdón**, ajustado a `ladron`. Mirándose a los ojos: "Perdóname por…" y "Gracias por…". Con variante por tema; por ejemplo, para prisas: "Perdóname por las veces que no tuve tiempo para ti".
4. **Momento de silencio** con el versículo y una oración breve tomados de la mano.
5. **Luz de esperanza:** "Para tener más paz el próximo año, vamos a…".

### Vela 3 · Alegría (rosa): lo bueno
Versículo: "Estén siempre alegres en el Señor" (Flp 4,4).
1. **Adivina a tu cónyuge:** 3 preguntas rápidas sobre el año. Usan el componente "responde sobre ti y adivina al otro" con **opciones cerradas**. Por ejemplo: "Mi mejor momento del año fue: un viaje · una fiesta familiar · un logro · un día normal juntos". *(Decisión de Claude.)* **Sí se muestran puntos** (lo decidió Pablo). Hay un contador visible y cada acierto suma puntos y hace que la llama brille más. El puntaje también aparece en la tarjeta final. No hay ranking entre parejas.
2. **"Lo que más admiro de ti"** (responde y adivina): paciencia · fe · ternura · trabajo · humor · fortaleza. Revelación y "Dile por qué".
3. **Reto personalizado.** Si `clima = dificil`: "Recuerden la vez que más se rieron este año". Si no: abrazo de 20 segundos sin soltarse.
4. **Luz de esperanza:** "Lo que más agradecemos de este año es…".

### Vela 4 · Amor: mirar adelante
Versículo: "Hoy les ha nacido un Salvador" (Lc 2,11), o 1 Cor 13,7 ("Todo lo espera").
1. **"Lo que más necesitamos el próximo año"** (ordenar en secreto): tiempo juntos · paz · fe · salud · estabilidad · familia. Revelación comparando el top 3. → marca `necesidad: <top de cada uno>`.
2. **Propósito de Navidad:** 3 cartas generadas con las marcas, más una opción de escribir la suya. Ejemplos de reglas:
   - `peso` o `ladron` = trabajo o pantallas → "Una noche sin celulares antes del 24".
   - `fe = lejos` → "Confesarnos juntos antes de Navidad" o "Rezar un misterio cada noche de Adviento".
   - `peso = salud` → "Ofrecer juntos la Misa de Navidad por la salud de alguien".
   - `ladron = pleitos` → "Escoger una palabra clave para pausar cuando empecemos a pelear".
   - Siempre debe haber al menos un propósito "universal" para completar las 3 cartas.
3. **Invitación a la carta** (tarea, ver sección 10).
4. **Final:** las 4 velas encendidas y la tarjeta final (sección 9). Después, "Esperen al guía para el cierre".

**Si `fe = lejos`, la vela 4 lo retoma** explícitamente con una invitación suave a dejar entrar a Dios en esta Navidad, siempre en tono de esperanza y nunca de reproche.

## 9. Personalización

- Las marcas (`clima`, `peso` por persona, `fe`, `ladron`, `necesidad`) se guardan en el estado del juego.
- Las reglas viven en el archivo de contenido, no en los componentes. Cada reto o propósito tiene condiciones sobre las marcas y un respaldo por defecto.
- Con cualquier combinación de respuestas el juego debe tener contenido válido. Nunca puede quedar vacío.
- Tono: lo difícil se reconoce con delicadeza y siempre se lleva hacia la esperanza.
- **No hay opción de duelo o pérdida.** Pablo no sabe de ninguna pareja del grupo que haya pasado por algo así este año. Aun así, las opciones de "algo difícil" o "salud" se redactan con delicadeza, por si alguien las usa para algo más fuerte.

## 9b. Calendario (propuesta de Claude; Pablo la puede ajustar)

| Día | Qué |
|-----|-----|
| Mar 1 – mié 2 dic | Primera versión jugable de punta a punta, con textos en borrador. |
| Mié 2 – jue 3 dic | Pablo revisa los textos y los ajustamos. |
| Jue 3 – vie 4 dic | Prueba real con Pablo y Paloma, con tiempo medido, y recortes. |
| Sáb 5 dic | Versión final publicada y QR listo. |
| Dom 6 dic | Reunión. |

El orden de construcción: **primero el recorrido completo con todas las interacciones en bruto y después pulir.** Así la prueba de tiempo puede hacerse temprano.

## 10. Lo que se llevan

### Tarjeta final
- Una imagen generada en el celular, en formato vertical para compartir en WhatsApp o redes.
- Lleva: los nombres, la corona con las 4 velas encendidas, las 4 luces de esperanza, el propósito elegido, un versículo y la fecha.
- Se puede descargar o compartir con Web Share cuando el navegador lo soporte. Si no, se indica "mantén presionada la imagen para guardarla".

### Carta de Nochebuena (tarea para casa)
- La tarjeta final tiene un botón "Escribir mi carta de Nochebuena". Copia o comparte un link a la sección de carta de la app.
- En casa, cada uno abre esa sección en su propio celular, escribe a su cónyuge y genera un **link sellado** que manda por WhatsApp.
- **El texto va codificado dentro del link** (en el fragmento `#`, comprimido u ofuscado), así que no se necesita servidor.
- Si el destinatario lo abre **antes de la fecha de apertura**, ve una cuenta regresiva con la vela de Cristo apagada.
- En la fecha de apertura se enciende la vela blanca con una animación y aparece la carta.
- Hay un botón para agregar un recordatorio al calendario con un archivo `.ics` generado en el navegador.
- Es un **candado de honor**, no seguridad real: se puede decodificar o cambiar la hora del celular. Pablo lo sabe y lo acepta.
- Riesgo aceptado: si alguien pierde el link, pierde la carta.

## 11. Dirección visual (aprobada con boceto)

- Noche morada de Adviento: fondo violeta muy oscuro y tarjetas morado medio con efecto de vidrio sutil.
- Luz cálida de las velas: dorado o ámbar en botones, llamas y acentos. Vela rosa para la alegría y blanca en el centro.
- Corona verde con las 4 velas siempre arriba como barra de progreso.
- Títulos en serif cálida y texto en sans legible. Tamaños grandes, porque habrá participantes mayores.
- Las llamas se mueven con un parpadeo suave. Al encender una vela hay un brillo y partículas. Al revelar respuestas, una animación de volteo o aparición.
- Boceto de referencia: inicio de etapa, deslizador en secreto y encendido con dos dedos.

## 12. Técnico

- React + Vite + TypeScript como sitio estático, desplegado en Vercel o GitHub Pages (Pablo elige).
- Todo el contenido (versículos, preguntas, opciones, retos, propósitos y reglas) está en un archivo de datos tipado, separado de la UI, para que Pablo pueda editar textos sin tocar componentes.
- El estado vive en el cliente y **se guarda en `localStorage`** para que una recarga accidental no borre el progreso. Hay un botón discreto de "Empezar de nuevo".
- Sin dependencias de red después de la carga. La app es una sola ruta; la carta se reconoce por el fragmento de la URL.
- Encender con dos dedos usa Pointer Events multitouch. Si el dispositivo no detecta dos toques, hay un respaldo: cada uno mantiene presionado su círculo por turnos.
- Pantalla de inicio: nombres de los dos y "¿Listos?" con cuenta regresiva.
- **Ritmo:** la app no controla el tiempo sola. En el archivo de contenido, cada paso está marcado como `esencial` u `opcional`, para poder recortar rápido después de la prueba. Siempre hay disponible un enlace discreto: "¿Se acabó el tiempo? Ir al final". Ese enlace salta a la vela 4 en versión mínima (propósito, tarjeta e invitación a la carta), así ninguna pareja se va sin lo que se lleva a casa. El guía avisa en voz alta cuando falten unos 5 minutos. *(Decisión de Claude.)*
- **Teléfonos:** iOS 15 o posterior y Chrome Android de los últimos 3 años. En celulares más viejos se usan alternativas en lugar del efecto de vidrio y de compartir archivos. Si una pareja no puede abrirlo, juega en el celular de su cónyuge o el guía presta uno. *(Decisión de Claude.)*

## 13. Decisiones de Pablo y decisiones de Claude

**Decidió Pablo:** un solo celular, formato híbrido con guía, 20–25 minutos, la corona de Adviento en su orden real, la esperanza como tema general, profundidad alta siempre hacia la esperanza, el patrón eligen → revelan → hablan, las 10 interacciones de la lista, la carta de Nochebuena como tarea, el estilo visual del boceto y el enfoque React + Vite estático.

**Decidió Claude (Pablo puede corregir):**
- El guía no usa la app.
- La luz de esperanza en cada vela.
- Las marcas y las reglas concretas de personalización.
- Que el texto de las opciones lo redacta Claude y Pablo lo revisa.
- La fecha de apertura de la carta: **24 de diciembre a las 19:00, hora local del celular**.
- Guardar el progreso en `localStorage`.
- El respaldo para el encendido con dos dedos.
- Los versículos de las velas 3 y 4.
- Los tamaños de letra grandes.

## 14. Lo que queda para el builder

- Estructura de componentes, manejo de estado y librería de animaciones.
- Cómo se codifica la carta en el link, siempre que sea estable y quepa en un link de WhatsApp.
- Cómo se genera la imagen de la tarjeta.
- Detalles finos de animación, sonidos opcionales y microtextos.
- Redacción final de las variantes de cada reto y propósito, siguiendo el tono de la sección 8.

## 15. Riesgos

- **Tiempo:** el estimado es de 24–28 minutos, al límite. Hay que medirlo jugando y recortar si hace falta (por ejemplo, 2 preguntas en lugar de 3 en la vela 3).
- **Multitouch en algunos Android o iOS:** se resuelve con el respaldo por turnos.
- **Conexión del salón:** la primera carga debe ser ligera.
- **Pérdida del link de la carta:** riesgo aceptado.

## 16. Cambios después de la primera prueba de Pablo (30 nov)

- **Pase de celular siempre:** cada pregunta en secreto empieza con "Pásale el celular a…", también para quien abre. Quién empieza se va alternando.
- **Pláticas:** hay dos contadores de 30 segundos, uno por persona. Cualquiera de los dos puede empezar.
- **Letrero "Contesten los dos juntos":** aparece en grande en las respuestas en pareja, en la luz de esperanza y en el propósito.
- **"En el foco":** es una dinámica nueva. Uno contesta sobre sí mismo, el otro adivina y solo se platica de quien contestó. Hay uno por vela y el foco se alterna entre los dos: `v1-peso` (A), `v2-dentro` (B), `v3-risa` (A, con puntos), `v4-espero` (B). Se quitó `v3-plan` para compensar el tiempo.
- **Cronómetros según el tipo de pregunta:** cuando contestan los dos por separado hay dos de 30 s. En "En el foco" hay uno de 30 s solo para quien está en el foco. Cuando contestan juntos hay uno solo de 1 minuto.
- **Pláticas personalizadas (`talkPair`):** si contestaron distinto, cada uno recibe su pregunta armada con las dos respuestas, por ejemplo "Ana, ¿por qué crees que a Pablo le robó más la paz «el dinero» y a ti «las prisas»?". Si contestaron igual, reciben una sola invitación en común.
- **Recorte a 25 minutos:** con todo prendido el juego duraba unos 40 minutos. Ahora cada vela tiene 4 pasos: Esperanza (clima, Dios en nuestro año, luz, vela), Paz (lo que nos robó la paz, perdón de 60 s, luz, vela), Alegría (mejor momento, en el foco: risa, luz, vela) y Amor (en el foco: lo que espero, oración, propósito, luz, vela, tarjeta). Los pasos apagados quedan con `off: true` para poder prenderlos otra vez.
- **Alegría:** "Lo que más admiro de ti" (adivinar, con puntos) reemplaza a "Mi mejor momento del año", que queda apagado.
- **Encender la vela:** ahora basta con sostener 0.8 s, con una barra de avance mientras sostienen. La llama crece desde la mecha. Se corrigió que, si los dos dedos tocaban en el mismo instante, el segundo se perdía.
