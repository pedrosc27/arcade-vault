# SPEC 01 — Pantallas del MVP (solo parte visual)

> **Estado:** Implementado
> **Depende de:** —
> **Fecha:** 2026-12-24
> **Objetivo:** Portar a rutas de Next.js las cinco pantallas de `references/templates/` como réplica visual fiel, sin implementar ningún juego.

## Alcance

**Dentro:**

- Navegación superior, panel móvil y pie de página comunes a todas las pantallas.
- Cinco pantallas, cada una en su ruta:

| Pantalla           | Prototipo         | Ruta               |
| ------------------ | ----------------- | ------------------ |
| Biblioteca         | `biblioteca.jsx`  | `/`                |
| Detalle del juego  | `detalle.jsx`     | `/games/[id]`      |
| Reproductor        | `reproductor.jsx` | `/games/[id]/play` |
| Acceso             | `auth.jsx`        | `/login`           |
| Salón de la Fama   | `salon.jsx`       | `/hall-of-fame`    |

- Interacciones de interfaz: búsqueda y filtro por categoría, inclinación 3D de las tarjetas, pestañas de acceso, pestañas del salón y menú móvil.
- Datos ficticios del prototipo: 8 juegos, categorías y clasificaciones generadas con `seededScores`.
- Sesión ficticia guardada en `localStorage`.

**Fuera de alcance (para futuros specs):**

- Cualquier juego y su lógica: controles, puntuación, vidas, niveles y colisiones.
- La puntuación simulada del prototipo, que sube sola al azar.
- El overlay EN PAUSA y el modal FIN DEL JUEGO, incluido el guardado de puntuaciones (`av_scores`).
- Backend, base de datos, autenticación real y acceso con Google o GitHub.
- Créditos reales: `CRÉDITOS · 03` es un texto fijo.
- Página 404 con diseño propio.

## Modelo de datos

Los datos son constantes en el repositorio. Se copian de `references/templates/data.jsx` sin cambiar los valores.

```ts
// lib/games.ts
type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

type Game = {
  id: string; // "bloque-buster"
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: string; // clase CSS: "cover-bricks"
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string; // "12.4K"
};

// lib/scores.ts
type ScoreRow = { rank: number; name: string; score: number; date: string };

// lib/session.ts
type SessionUser = { name: string }; // mayúsculas, 10 caracteres como máximo
```

Convenciones:

- `lib/games.ts` exporta `GAMES` y `CATEGORIES`, que incluye `"TODOS"` como primer filtro.
- `lib/scores.ts` exporta `seededScores(seed, count)`. Es determinista: la misma semilla da las mismas filas en servidor y cliente.
- La semilla del detalle es `id.length * 17 + 3`, con 10 filas. La del salón es `id.length * 23 + 7`, con 12 filas.
- La clave de `localStorage` es `av_user`. Contiene un `SessionUser` en JSON y no existe cuando no hay sesión.
- La contraseña y el correo nunca se guardan.

## Plan de implementación

Antes de escribir código, leer las guías pertinentes de `node_modules/next/dist/docs/`. Usar `/frontend-design` en los pasos de interfaz, dentro de los límites de una réplica fiel.

1. **Datos.** Crear `lib/games.ts` y `lib/scores.ts`. Comprobar con `npx tsc --noEmit`.
2. **Sesión.** Crear `lib/session.ts` con la lectura, el guardado, el borrado y un hook `useSession` basado en `useSyncExternalStore`. En el servidor el usuario es `null`. Un valor corrupto en `av_user` se trata como sesión inexistente.
3. **Marco común.** Crear `components/nav.tsx` y `components/footer.tsx`, e integrarlos en `app/layout.tsx` alrededor de `<main className="av-main">`. Prueba manual: `/` muestra la navegación y el pie.
4. **Biblioteca.** Crear `components/game-card.tsx` y `components/library.tsx`, y sustituir el contenido de `app/page.tsx`. Prueba manual: buscar y filtrar en `/`.
5. **Detalle.** Crear `app/games/[id]/page.tsx` con `generateStaticParams` para los 8 juegos y `notFound()` para un `id` desconocido. Prueba manual: abrir un juego desde la biblioteca.
6. **Reproductor.** Crear `app/games/[id]/play/page.tsx` y `components/player-hud.tsx`, con los mismos `generateStaticParams` y `notFound()`. Prueba manual: entrar con JUGAR AHORA y volver con SALIR.
7. **Acceso.** Crear `app/login/page.tsx` y `components/auth-form.tsx`. Prueba manual: entrar, recargar y cerrar sesión.
8. **Salón de la Fama.** Crear `app/hall-of-fame/page.tsx` y `components/hall-of-fame.tsx`. Prueba manual: cambiar de pestaña con y sin sesión.

Los estilos salen de las clases que ya existen en `app/globals.css`. Ese archivo solo cambia si un elemento semántico, como un enlace, necesita un ajuste para verse igual que en el prototipo.

## Criterios de aceptación

**General**

- [ ] `npm run build`, `npx tsc --noEmit` y `npx eslint app components lib` terminan sin errores.
- [ ] Las cinco rutas cargan sin errores ni avisos de hidratación en la consola.
- [ ] A 1440 px y a 390 px de ancho, cada pantalla muestra los mismos textos, bloques y colores que el prototipo, salvo lo excluido en el alcance.
- [ ] Ninguna pantalla tiene desplazamiento horizontal a 390 px.
- [ ] Todos los enlaces y botones con acción se pueden usar solo con el teclado.

**Navegación**

- [ ] "Biblioteca" aparece activa en `/`, `/games/[id]` y `/games/[id]/play`.
- [ ] "Salón de la Fama" aparece activa en `/hall-of-fame`.
- [ ] El menú móvil se abre con el botón `≡` y se cierra al pulsar el fondo o un enlace.

**Biblioteca**

- [ ] Sin filtros se ven 8 juegos.
- [ ] La búsqueda por título no distingue mayúsculas y se combina con la categoría elegida.
- [ ] Una búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
- [ ] Pulsar una tarjeta o su botón JUGAR abre `/games/[id]`.

**Detalle y reproductor**

- [ ] El detalle muestra portada, etiquetas, descripción, estadísticas y 10 puntuaciones.
- [ ] JUGAR AHORA abre `/games/[id]/play` y VOLVER AL VAULT abre `/`.
- [ ] El HUD muestra puntuación `0`, 3 vidas y nivel `01`, y esos valores no cambian con el tiempo.
- [ ] El HUD muestra el nombre del usuario, o `INVITADO` si no hay sesión.
- [ ] PAUSA y FIN se ven, pero no cambian nada. SALIR vuelve a `/games/[id]`.
- [ ] `/games/xyz` y `/games/xyz/play` muestran la página 404 de Next.js.

**Acceso y salón**

- [ ] La pestaña CREAR CUENTA añade el campo de correo.
- [ ] Enviar el formulario inicia sesión con el nombre en mayúsculas, recortado a 10 caracteres, y abre `/`.
- [ ] Enviar el formulario sin nombre inicia sesión como `PLAYER1`.
- [ ] La sesión se mantiene al recargar, y pulsar el nombre en la navegación la cierra.
- [ ] JUGAR COMO INVITADO abre `/` sin sesión.
- [ ] Al volver a `/login` tras enviar el formulario, los campos están vacíos.
- [ ] Cada pestaña del salón muestra el podio y 12 filas de su juego.
- [ ] La fila "TU MEJOR MARCA" solo aparece con sesión iniciada.

## Decisiones

**Confirmadas por el usuario**

- **Sí:** solo la parte visual, sin ningún juego.
- **Sí:** rutas en inglés, con la biblioteca en `/`. Los textos de la interfaz siguen en español.
- **Sí:** reproductor como maqueta. **No:** simular la puntuación como hace el prototipo.
- **Sí:** sesión ficticia en `localStorage`. **No:** guardar `av_scores`, porque el prototipo nunca lo vuelve a leer.
- **Sí:** réplica fiel del prototipo. **No:** rediseñar ni reinterpretar las pantallas.

**Tomadas sin confirmación: revisar antes de aprobar**

La segunda ronda de preguntas se cerró sin respuesta. Estos puntos siguen la opción más pequeña o la del prototipo.

- **Pausa y fin de juego fuera.** Con el reproductor como maqueta no serían visibles. Encajan mejor en el spec del primer juego.
- **404 por defecto de Next.js.** El prototipo no define esa pantalla.
- **El acceso admite cualquier dato, incluso vacío.** Es el comportamiento del prototipo. Los botones GOOGLE y GITHUB no hacen nada.
- **El nombre es "Arcade Vault".** La petición decía "Arcade Bot", pero el prototipo y los metadatos usan "Arcade Vault".
- **Carpetas `components/` y `lib/` en la raíz.** El proyecto no tiene `src/` y `@/*` ya apunta a la raíz.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| El servidor no conoce `localStorage`, así que la navegación puede mostrar "Iniciar Sesión" un instante. | `useSyncExternalStore` con `null` en el servidor evita el error de hidratación. El parpadeo se acepta en el MVP. |
| `cacheComponents` oculta las rutas anteriores en vez de desmontarlas, y la contraseña escrita seguiría en el formulario. | `components/auth-form.tsx` vacía sus campos al enviar y al ocultarse. |
| `usePathname` y `params` pueden exigir un límite `<Suspense>` en las rutas dinámicas. | `generateStaticParams` cubre los 8 juegos. Si el build lo pide, se añade `<Suspense>` alrededor del componente afectado. |
| El prototipo usa `<a>` sin `href`, y los enlaces reales traen color y subrayado del navegador. | Ajustar esos estilos en `app/globals.css`, que no carga el reset de Tailwind. |
| `localStorage` puede estar bloqueado. | `lib/session.ts` captura el error y la aplicación funciona como invitado. |
