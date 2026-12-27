# SPEC 03 — Acerca de y formulario de contacto

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-26
> **Objetivo:** Portar la pantalla "Acerca de" de `references/templates/home-about/` a `/about` como réplica visual fiel, con un formulario de contacto que envía un correo real al equipo mediante Resend.

## Alcance

**Dentro:**

- Página en `/about`, con las tres partes de `about.jsx`, en este orden:

| Parte     | Contenido                                                                              |
| --------- | -------------------------------------------------------------------------------------- |
| Portada   | ▸ ACERCA DE, título, misión y 3 tarjetas con iconos (corazón, navegador y planta)      |
| Separador | Dos líneas y 24 píxeles parpadeantes                                                   |
| Contacto  | CONTÁCTANOS, texto, 3 avisos con led y el formulario con nombre, correo y mensaje      |

- Envío del mensaje al equipo con una Server Action que llama a la API REST de Resend.
- Validación en el navegador y en el servidor.
- Estados del formulario: inicial, enviando, error y terminal de éxito.
- Enlace "Acerca de" en la navegación superior y en el panel móvil, después de "Salón de la Fama".
- Variables de entorno documentadas en `.env.example`.

**Fuera de alcance (para futuros specs):**

- Dominio propio verificado en Resend.
- Correo de confirmación al visitante.
- Honeypot, límite de envíos por IP y CAPTCHA.
- Guardar los mensajes en una base de datos.
- Plantillas de correo en HTML.
- Soporte de `prefers-reduced-motion`.

## Modelo de datos

No hay persistencia nueva. El mensaje solo existe en el formulario y en el correo enviado.

```ts
// lib/contact.ts
type ContactInput = { name: string; email: string; message: string };
type ContactResult = { ok: true } | { ok: false; error: string };

const CONTACT_LIMITS = { name: 80, email: 254, message: 2000 };
```

Convenciones:

- `lib/contact.ts` exporta los tipos, los límites y una función de validación. La usan el formulario y la Server Action.
- Los tres campos se recortan con `trim()` antes de validarlos y enviarlos.
- La Server Action trata su argumento como dato no fiable: comprueba también que cada campo sea un texto.

**Variables de entorno**, leídas solo en el servidor y sin el prefijo `NEXT_PUBLIC_`:

| Variable             | Contenido                                                              |
| -------------------- | ---------------------------------------------------------------------- |
| `RESEND_API_KEY`     | Clave de la API de Resend                                              |
| `CONTACT_FROM_EMAIL` | Remitente. Valor inicial: `Arcade Vault <onboarding@resend.dev>`       |
| `CONTACT_TO_EMAIL`   | Destinatario. Con el remitente inicial, el correo de la cuenta de Resend |

**Petición a Resend:** `POST https://api.resend.com/emails`, con las cabeceras `Authorization: Bearer <clave>` y `Content-Type: application/json`.

| Campo      | Valor                                                                     |
| ---------- | ------------------------------------------------------------------------- |
| `from`     | `CONTACT_FROM_EMAIL`                                                      |
| `to`       | `CONTACT_TO_EMAIL`                                                        |
| `reply_to` | Correo del visitante                                                      |
| `subject`  | `[Arcade Vault] Mensaje de <nombre>`, con el nombre en una sola línea     |
| `text`     | Nombre, correo y mensaje en texto plano                                   |

## Estados del formulario

| Estado   | Qué se ve                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------ |
| Inicial  | Los tres campos y ▶ ENVIAR MENSAJE                                                                     |
| Enviando | El botón queda desactivado y muestra ENVIANDO…                                                         |
| Error    | Un aviso sobre el botón. Los datos escritos se conservan                                               |
| Éxito    | La terminal del prototipo, con el nombre en mayúsculas y ENVIAR OTRO MENSAJE, que vuelve al formulario vacío |

Textos del aviso de error:

| Causa                                          | Texto                                                       | Sacudida |
| ---------------------------------------------- | ----------------------------------------------------------- | -------- |
| Algún campo vacío                              | COMPLETA TODOS LOS CAMPOS.                                  | Sí       |
| Correo con formato inválido                    | EL CORREO NO ES VÁLIDO.                                     | Sí       |
| Campo demasiado largo                          | `<CAMPO>`: MÁXIMO `<N>` CARACTERES.                         | Sí       |
| Fallo de Resend, de red o de configuración     | NO SE PUDO ENVIAR EL MENSAJE. INTÉNTALO DE NUEVO.           | No       |

## Plan de implementación

Antes de escribir código, leer las guías pertinentes de `node_modules/next/dist/docs/`, en especial las de formularios, Server Actions y variables de entorno. Usar `/frontend-design` en los pasos de interfaz, dentro de los límites de una réplica fiel.

1. **Página sin formulario.** Añadir a `app/globals.css` las reglas de la sección `ABOUT PAGE` de la plantilla, sin duplicar las que ya existan ni copiar `GAMEPAD`. Crear `components/about.tsx`, de servidor, con la portada, el separador y la introducción de contacto. Crear `app/about/page.tsx` con sus metadatos. Usar `components/reveal.tsx` en el separador y en la sección de contacto. Prueba manual: comparar `/about` con la plantilla.
2. **Validación.** Crear `lib/contact.ts` con los tipos, los límites y la función de validación. Comprobar con `npx tsc --noEmit`.
3. **Envío.** Crear `app/about/actions.ts` con la Server Action `sendContactMessage`, que valida y llama a Resend con `fetch` y un tiempo máximo de 10 segundos. Crear `.env.example` con las tres variables sin valores secretos, y añadir `!.env.example` a `.gitignore`, que hoy ignora `.env*`. Comprobar con `npx tsc --noEmit`.
4. **Formulario.** Crear `components/contact-form.tsx`, de cliente, con los cuatro estados, e integrarlo en `components/about.tsx`. Prueba manual: con las variables en `.env.local`, enviar un mensaje y recibirlo; después, repetir con una clave inválida.
5. **Navegación.** Añadir "Acerca de" (`/about`) a `components/nav.tsx`, en la barra y en el panel móvil. Prueba manual: recorrer las rutas y comprobar el enlace activo.
6. **Documentación.** Actualizar `CLAUDE.md`: añadir la ruta `/about` y las variables de entorno, y corregir las frases que dicen que no existe backend y que `about.jsx` no está portado.

## Criterios de aceptación

**Página y navegación**

- [ ] `/about` muestra las tres partes en el orden de la tabla, con los textos de `about.jsx`.
- [ ] A 1440 px y a 390 px de ancho, `/about` coincide visualmente con la plantilla y no tiene scroll horizontal.
- [ ] El separador y la sección de contacto aparecen al entrar en pantalla y permanecen visibles, también al salir de la ruta y volver.
- [ ] "Acerca de" es el último enlace de sección en la barra y en el panel móvil, y solo aparece activo en `/about`.

**Formulario**

- [ ] Cada campo tiene una etiqueta asociada, y el formulario se puede completar y enviar con el teclado.
- [ ] Enviar con un campo vacío, o solo con espacios, sacude el formulario y muestra COMPLETA TODOS LOS CAMPOS.
- [ ] Enviar `abc` como correo sacude el formulario y muestra EL CORREO NO ES VÁLIDO.
- [ ] Un mensaje de 2000 caracteres se acepta, y uno de 2001 muestra el aviso de longitud.
- [ ] Ninguno de los tres casos inválidos llama a Resend.
- [ ] Mientras se envía, el botón está desactivado y un segundo clic no envía otro correo.
- [ ] La terminal de éxito solo aparece cuando Resend acepta el envío.
- [ ] ENVIAR OTRO MENSAJE muestra el formulario vacío.
- [ ] El aviso de error se anuncia a los lectores de pantalla (`role="alert"`).

**Correo**

- [ ] Un envío válido llega a `CONTACT_TO_EMAIL` con el nombre, el correo y el mensaje escritos.
- [ ] Responder a ese correo dirige la respuesta al correo del visitante.
- [ ] Un mensaje con `<b>hola</b>` llega como texto literal.
- [ ] Con una clave inválida, sin `RESEND_API_KEY` o sin conexión, se muestra el aviso de fallo y los datos siguen en el formulario.
- [ ] La Server Action rechaza los datos inválidos aunque se omita la validación del navegador.

**Calidad**

- [ ] `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build` terminan sin errores, también sin las variables de entorno.
- [ ] La clave de Resend no aparece en `.next/static` ni en ningún archivo registrado en git.
- [ ] `git status` muestra `.env.example` y no muestra `.env.local`.
- [ ] La consola del navegador no muestra errores al cargar `/about` ni al enviar un mensaje válido.

## Decisiones

**Confirmadas por el usuario**

- **Sí: ruta `/about`.** Sigue el criterio de rutas en inglés y textos en español. Se descartó `/acerca-de`.
- **Sí: remitente `onboarding@resend.dev`.** No requiere dominio y basta para la maqueta. El remitente está en una variable para cambiarlo sin tocar el código.
- **Sí: un solo correo, al equipo, con `reply_to` al visitante.** Se descartó la copia al visitante: exige un dominio verificado y permitiría enviar correos a direcciones ajenas.
- **Sí: Server Action con `fetch`.** No añade dependencias. Se descartó el SDK `resend`, y también un Route Handler, porque ningún otro cliente envía mensajes.
- **Sí: aviso de error en el formulario.** El prototipo no define ese estado. Se descartaron la terminal con error y la sacudida sin texto.
- **Sí: sacudida y texto para los datos inválidos.** Se aparta del prototipo, que solo sacude.
- **Sí: límites de 80, 254 y 2000 caracteres.**
- **Sí: solo validación como protección.** Se descartaron el honeypot, el límite por IP y el CAPTCHA.

**Tomadas sin confirmación: revisar antes de aprobar**

- **Los nombres de las variables de entorno y los textos de ENVIANDO… y de los avisos.** El prototipo no los define.
- **Correo en texto plano.** Evita que el contenido del visitante se interprete como HTML.
- **Validación propia en lugar de la del navegador (`noValidate`).** Los avisos nativos impedirían mostrar la sacudida y el texto.
- **Una configuración incompleta se trata como fallo de envío.** El servidor registra la causa y el visitante ve el aviso general. El build no falla.
- **Los registros del servidor no incluyen datos del visitante ni la clave.** Solo el estado y el nombre del error de Resend.
- **El formulario conserva su estado al cambiar de ruta.** Next.js oculta la página en vez de desmontarla, y así no se pierde un mensaje a medio escribir.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Sin límite de envíos, un bot puede llenar el buzón y agotar la cuota diaria de Resend. | Se acepta en este spec. Antes de publicar el sitio conviene añadir un límite por IP o un CAPTCHA. |
| Con `onboarding@resend.dev`, Resend responde 403 si el destinatario no es el correo de la cuenta. | Documentarlo en `.env.example`. El registro del servidor muestra el error de Resend. |
| Si no hay conexión, la llamada a la Server Action falla en el navegador y no devuelve un `ContactResult`. | El formulario captura esa excepción y muestra el aviso de fallo. |
| Tras agotarse los 10 segundos, Resend podría haber aceptado el correo, y reintentar lo duplicaría. | Se acepta: un duplicado ocasional en el buzón del equipo no causa daño. |
| Un envío antes de la hidratación podría poner los datos en la URL. | Los campos no llevan `name`, como en `components/auth-form.tsx`. |
| La página promete RESPUESTA EN 24-48H. | El texto se copia del prototipo. El equipo debe revisar el buzón o cambiarlo antes de publicar. |

## Lo que **no** entra en este spec

- Dominio propio y correo de confirmación al visitante.
- Honeypot, límite por IP y CAPTCHA.
- Base de datos de mensajes y plantillas HTML.

Cada uno de esos puntos, si llega, va en su propio spec.
