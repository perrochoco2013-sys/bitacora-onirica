# Guía de Bitácora Onírica

## Parte 1. Publicar (se hace una sola vez)

Conviene crear las cuentas a nombre de Pía, con su correo, para que la página sea suya.

1. **GitHub** (github.com): crear una cuenta y un repositorio **público** llamado `bitacora-onirica`. Público significa que cualquiera puede ver los archivos del proyecto, incluidos los borradores. No hay que escribir ahí nombres ni datos de clientes.
2. En el repositorio: *Add file → Upload files*. Arrastrar todo lo que hay en esta carpeta, incluido `.pages.yml` (la carpeta `.claude` no hace falta). Presionar *Commit changes*.
3. **Cloudflare Pages** (dash.cloudflare.com, cuenta de Pía): el proyecto `bitacora-onirica` está conectado a este repositorio y publica solo cada cambio en www.bitacoraonirica.com. No usa comando de compilación. El dominio y el contador de visitas están en la misma cuenta. Si se cambia el código (carpetas `js` o `css`), hay que subir el número `?v=` en `index.html`, `tema.html`, `panel.html` y `404.html`; si no, los navegadores siguen usando la versión anterior por unas 4 horas.
4. **Panel** (app.pagescms.org): entrar con GitHub, instalar la aplicación en el repositorio y abrirlo.
5. Hacer un cambio de prueba en el panel, guardar y comprobar que aparece en la web.

Para que otra persona edite, en el panel ir a *Collaborators* e invitarla con su correo. No necesita cuenta de GitHub.

## Parte 2. Usar la página (para Pía)

La guía breve para Pía está en la propia web, en el enlace **Panel** del pie (archivo `panel.html`). Este es el resumen. El panel está casi todo en español; *Save* es guardar. Los cambios tardan un par de minutos en verse.

| Quiero… | Voy a… |
|---|---|
| Poner o cambiar mi WhatsApp | WhatsApp, redes, música y colores |
| Agregar o cambiar un producto, su precio o su foto | Tienda → categoría → Productos |
| Marcar algo como agotado | Tienda → producto → apagar *Disponible* |
| Cambiar el volumen o quitar la música | WhatsApp, redes, música y colores → Música |
| Quitar la bienvenida entre nubes | Textos y fotos de la portada → Bienvenida → apagar *Mostrar la bienvenida* |
| Agregar o completar una planta | Fichas de plantas → Plantas |
| Publicar un escrito | Temas y escritos → elegir tema → Escritos → activar *Publicado* |
| Cambiar fotos o textos de la portada | Textos y fotos de la portada |

**Importante:** la web no cobra ni descuenta stock. Cada pedido llega como mensaje de WhatsApp, y ahí se coordinan el pago y la entrega.

## Antes de abrirla al público

- Reemplazar los productos de ejemplo y apagar *Mostrar aviso de productos de ejemplo*.
- Revisar qué permisos sanitarios piden los extractos según su uso (cosmético, alimento o medicinal) antes de venderlos, y no prometer efectos de salud sin respaldo.
- Cambiar la foto de la habitación del carrusel: en el Canva es una captura de una publicación de Instagram de otra cuenta (mindvrchives), así que hace falta su permiso o usar otra foto.
