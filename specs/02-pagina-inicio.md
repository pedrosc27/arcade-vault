# SPEC 02 — Página de inicio

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-25
> **Objetivo:** Portar la pantalla Inicio de `references/templates/home-about/` a `/` como réplica visual fiel y mover la Biblioteca a `/games`.

## Alcance

**Dentro:**

- Página de inicio en `/`, con las siete secciones de `home.jsx`, en este orden:

| Sección          | Contenido                                                                 |
| ---------------- | ------------------------------------------------------------------------- |
| Portada          | Título, 8 siluetas flotantes, EXPLORAR JUEGOS y CREAR CUENTA              |
| `// 01`          | ¿POR QUÉ ARCADE VAULT?, con 4 tarjetas e iconos                           |
| `// 02`          | JUEGOS DISPONIBLES AHORA, con los 6 primeros juegos de `GAMES`            |
| Estadísticas     | `12+`, `MILES` y `GLOBAL`                                                 |
| `// 03`          | ACTIVIDAD EN VIVO, con la lista de partidas y TOP JUGADORES · HOY         |
| `// 04`          | PRECIOS, con el plan único y las preguntas frecuentes                     |
| Cierre           | ¿LISTO PARA JUGAR? e INSERTAR MONEDA →                                    |

- La Biblioteca pasa de `/` a `/games`, sin cambios de contenido.
- Enlace "Inicio" en la navegación superior y en el panel móvil, antes de "Biblioteca".
- Actualización de los enlaces y redirecciones que apuntaban a `/` como Biblioteca.
- `/login?tab=up` abre el formulario en la pestaña de crear cuenta.
- Animación de aparición de las secciones al hacer scroll.

**Fuera de alcance (para futuros specs):**

- La pantalla "Acerca de" (`about.jsx`), su formulario de contacto y su enlace en la navegación.
- Datos reales de estadísticas, actividad y jugadores. Los textos son fijos y la lista no se actualiza sola.
- Contenido distinto según la sesión.
- Soporte de `prefers-reduced-motion`.
- Las secciones `ABOUT PAGE`, `GAMEPAD` y `Theme variants` de la hoja de estilos de la plantilla.

## Modelo de datos

No hay estructuras compartidas ni persistencia nuevas. Los textos y las cifras de `home.jsx` se copian sin cambiar los valores, como constantes locales de `components/home.tsx`. Los juegos salen de `GAMES`, en `lib/games.ts`.

El único dato de entrada nuevo es el parámetro `tab` de `/login`. El valor `up` abre la pestaña de crear cuenta. Cualquier otro valor, o su ausencia, abre la de iniciar sesión.

## Destinos de los enlaces

| Elemento                                                       | Destino           |
| -------------------------------------------------------------- | ----------------- |
| EXPLORAR JUEGOS, VER TODOS LOS JUEGOS →, INSERTAR MONEDA →     | `/games`          |
| CREAR CUENTA, EMPEZAR GRATIS →                                 | `/login?tab=up`   |
| Tarjeta de juego del inicio                                    | `/games/[id]`     |
| VER SALÓN →                                                    | `/hall-of-fame`   |
| Logo e "Inicio"                                                | `/`               |
| "Biblioteca"                                                   | `/games`          |
| VOLVER AL VAULT, en el detalle del juego                       | `/games`          |
| Enlace a `/` del Salón de la Fama (`components/hall-of-fame.tsx`) | `/games`       |
| Enviar el formulario de acceso o entrar como invitado          | `/games`          |

## Plan de implementación

Antes de escribir código, leer las guías pertinentes de `node_modules/next/dist/docs/`. Usar `/frontend-design` en los pasos de interfaz, dentro de los límites de una réplica fiel.

1. **Mover la Biblioteca.** Crear `app/games/page.tsx` con `<Library />`. Cambiar a `/games` los enlaces de `app/games/[id]/page.tsx` y `components/hall-of-fame.tsx`, y las dos redirecciones de `components/auth-form.tsx`. Hasta el paso 4, `/` sigue mostrando también la Biblioteca. Prueba manual: buscar y filtrar en `/games`, y volver a ella desde un juego.
2. **Navegación.** En `components/nav.tsx`, añadir "Inicio" (`/`) y apuntar "Biblioteca" a `/games`, en la barra y en el panel móvil. "Inicio" solo está activo en `/`. Prueba manual: recorrer las rutas y comprobar el enlace activo.
3. **Pestaña de registro.** Hacer que `app/login/page.tsx` y `components/auth-form.tsx` respeten `?tab=up`. Mantener el vaciado de campos al ocultarse la ruta. Prueba manual: abrir `/login` y `/login?tab=up`, y alternar entre ambas sin recargar.
4. **Inicio.** Añadir a `app/globals.css` los estilos de las secciones `HOME PAGE` y `ACTIVITY` de la plantilla, incluidos los de precios y preguntas frecuentes, sin duplicar reglas que ya existan. Crear `components/home.tsx` con las siete secciones y sustituir el contenido de `app/page.tsx`. En este paso las secciones se ven sin animación de aparición. Prueba manual: comparar `/` con la plantilla y pulsar cada enlace.
5. **Aparición al hacer scroll.** Crear `components/reveal.tsx`, un componente de cliente con `IntersectionObserver` que añade la clase `in` una sola vez, y usarlo en las seis secciones que llevan `reveal` en la plantilla. El resto del inicio sigue siendo de servidor. Prueba manual: bajar por la página, ir a otra ruta y volver.
6. **Documentación.** Actualizar en `CLAUDE.md` la descripción del proyecto, que todavía habla de una sola ruta `/`, y mencionar la plantilla `home-about`.

## Criterios de aceptación

**Inicio**

- [ ] `/` muestra las siete secciones en el orden de la tabla, con los textos y cifras de `home.jsx`.
- [ ] A 1440 px y a 390 px de ancho, `/` coincide visualmente con la plantilla, salvo por el enlace "Acerca de", y no tiene scroll horizontal.
- [ ] La sección `// 02` muestra BLOQUE BUSTER, CAÍDA, SERPENTINA, GLOTÓN, INVASORES y ROCAS.
- [ ] Cada enlace del inicio lleva al destino de la tabla de enlaces.
- [ ] Los elementos que navegan son enlaces reales y se pueden activar con el teclado.
- [ ] Cada sección con `reveal` aparece al entrar en pantalla y permanece visible.
- [ ] Al salir de `/` y volver, ninguna sección queda invisible al llegar a ella.
- [ ] El inicio es igual con y sin sesión, salvo el botón de la navegación.

**Biblioteca y navegación**

- [ ] `/games` muestra la Biblioteca, y la búsqueda y el filtro funcionan como antes.
- [ ] "Inicio" aparece activo solo en `/`.
- [ ] "Biblioteca" aparece activa en `/games`, `/games/[id]` y `/games/[id]/play`.
- [ ] El panel móvil muestra Inicio, Biblioteca, Salón de la Fama y el enlace de acceso.
- [ ] No existe ningún enlace a "Acerca de".
- [ ] VOLVER AL VAULT abre `/games`.

**Acceso**

- [ ] `/login` abre la pestaña de iniciar sesión, y `/login?tab=up`, la de crear cuenta.
- [ ] Tras visitar `/login?tab=up`, pulsar "Iniciar Sesión" en la navegación muestra la pestaña de iniciar sesión.
- [ ] Enviar el formulario o entrar como invitado abre `/games`.
- [ ] Al volver al formulario, los campos están vacíos.

**Calidad**

- [ ] `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build` terminan sin errores.
- [ ] La consola del navegador no muestra errores al recorrer las rutas.

## Decisiones

- **Sí: solo Inicio.** "Acerca de" incluye un formulario de contacto con sus propias decisiones y merece otro spec. Su enlace no se añade para no llevar a una página 404.
- **Sí: Biblioteca en `/games`.** Encaja con `/games/[id]` y `/games/[id]/play`. Se descartaron `/library`, separada de esas rutas, y poner el inicio en `/home`, porque la portada no sería lo primero que se ve.
- **Sí: este spec sustituye las rutas del SPEC 01** para la Biblioteca, VOLVER AL VAULT y la redirección tras el acceso. El SPEC 01 no se edita y queda como registro histórico.
- **Sí: tras el acceso se abre la Biblioteca.** Conserva el comportamiento actual. El inicio volvería a ofrecer crear una cuenta a quien acaba de entrar.
- **Sí: copiar los datos inventados.** Es una réplica fiel, como en el SPEC 01. Se descartó calcular la cifra de juegos desde el catálogo y quitar las secciones sin datos reales.
- **Sí: los botones de registro abren la pestaña de crear cuenta.** Se aparta del prototipo, que abre siempre la de iniciar sesión, para que el botón cumpla lo que dice.
- **Sí: el mismo inicio con y sin sesión.** Como en el prototipo. Evita un cambio visible al cargar, porque el servidor no conoce la sesión.
- **Sí: animar siempre.** Decisión del usuario: copia exacta del prototipo. Se descartó respetar `prefers-reduced-motion`.
- **Sí: enlaces reales en lugar de `onClick`.** Mismo criterio que en las pantallas del SPEC 01.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| El inicio anuncia `12+` juegos, pero el catálogo tiene 8, y la actividad "en vivo" es ficticia. | Se acepta mientras el producto sea una maqueta. Hay que sustituir esos datos antes de publicarlo. |
| Las animaciones pueden molestar a personas sensibles al movimiento. | Se acepta en este spec. Se puede añadir después con una regla en `app/globals.css`. |
| Las secciones con `reveal` empiezan invisibles, y sin JavaScript no aparecerían. | Se acepta: la aplicación ya depende de JavaScript. La portada no usa `reveal` y siempre se ve. |
| Con `cacheComponents`, leer `tab` en la petición exige un límite `<Suspense>`. | Colocar el límite en `app/login/page.tsx`, alrededor del formulario. |
| Next.js oculta `/login` en vez de desmontarla, y la pestaña anterior podría conservarse. | La pestaña inicial se toma del parámetro en cada visita. Hay un criterio de aceptación que lo comprueba. |
| Los estilos nuevos usan nombres genéricos, como `float` y `bounce`, que podrían chocar con otros. | Hoy no existen en `app/globals.css`. Comprobarlo de nuevo al copiarlos. |
