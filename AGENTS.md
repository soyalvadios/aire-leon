# AGENTS.md

## Proyecto

Aire León — sitio estático mobile-first para captar leads por WhatsApp (instalación, mantenimiento, reparación y reubicación de aire acondicionado en Naucalpan y Área Metropolitana).

Sin build, sin dependencias, sin frameworks, sin lint ni tests. HTML semántico + CSS y JS externos. Una landing (`index.html`) + 6 páginas locales de SEO.

## Estructura

```
index.html                          ← landing: secciones, JSON-LD HVACBusiness + FAQPage, OG
instalacion-aire-acondicionado-naucalpan.html      ← 6 páginas locales (servicio × zona)
mantenimiento-aire-acondicionado-naucalpan.html
reparacion-aire-acondicionado-cdmx.html
reubicacion-aire-acondicionado.html
aire-acondicionado-para-departamentos-cdmx.html
servicio-aire-acondicionado-area-metropolitana.html
robots.txt, sitemap.xml, llms.txt, favicon.ico, og-image.jpg
DEPLOY_SECURITY.md                  ← guía completa de despliegue Nginx/CSP/TLS
assets/css/styles.css               ← todos los estilos; tokens de color en :root
assets/js/main.js                   ← servicios, menú, cotizador, reveal, rate limit
assets/js/gtm.js                    ← loader de Google Tag Manager (externo para CSP)
assets/logo-aire-leon.png
assets/img/minisplit-hero.{webp,jpg}
```

## Desarrollo local

No existe `python` en este entorno; usar `python3`:

```bash
python3 -m http.server 8080   # desde la raíz del repo (hay rutas absolutas como /favicon.ico)
```

Abrir `http://localhost:8080`. No hay otro comando de verificación: el "test" es abrir la página y revisar la consola.

## Dónde vive el contenido (no obvio)

- Los **servicios** se generan desde `services[]` en `main.js` e inyectan en `#svcGrid`. Editar el HTML de esa sección no cambia nada; agregar un servicio requiere su ícono en `svcIcons[]` (misma posición).
- El **FAQ es HTML estático** en `index.html` (`#faqList`) **y** su schema `FAQPage` es un bloque `<script type="application/ld+json">` estático. `main.js` solo maneja el acordeón (`.faq-q`).
  - **Sincronización obligatoria:** las 10 preguntas/respuestas existen en 2 sitios (el HTML del acordeón y el JSON-LD `FAQPage`). Si editas una, edita la otra en el mismo commit.
- Textos de hero, zonas, proceso, footer y las 6 páginas locales son HTML estático.

## Páginas locales (SEO)

- Son archivos `.html` planos en la raíz, servidos en **URL limpia** (sin `.html`) gracias a `try_files $uri $uri.html $uri/ =404;` en Nginx.
- Cada una tiene: `<title>` + `<h1>` propios, `canonical` a sí misma, `BreadcrumbList` + `Service` + `HVACBusiness` JSON-LD, y CTA de WhatsApp con mensaje específico servicio+zona (`data-event="click_whatsapp_local"`).
- Reutilizan el header/footer/sticky/GTM de `index.html` (el header usa anclas absolutas `/#servicios`, etc.).
- El enlazado interno está en `index.html` (tags de zona y footer) y entre páginas (bloque "También te puede interesar"). Mantenerlo al agregar páginas.

## Reglas del proyecto

- WhatsApp `525559645322`: cambiar en `WA` (`main.js`) **y** en todos los `wa.me`/`tel:` de `index.html` **y de las 6 páginas locales**.
- Dominio canónico `https://aireleon.com.mx/`: aparece en canonical, OG, JSON-LD, `robots.txt` y `sitemap.xml`.
- JS en estilo ES5: `var`, funciones anónimas, sin módulos ni transpilación. Mantenerlo así.
- Todo CTA de WhatsApp/llamada lleva `data-event`. GTM está instalado vía `assets/js/gtm.js` (`GTM-NCHDG8JC`); los `data-event` se disparan solo si el contenedor GTM los mapea.
- El cotizador sanea con `cleanInput()` y limita a 8 s entre envíos con `canSubmitQuote()` (`localStorage`, clave `aireleon_quote_last_submit`).
- **Sin estilos inline ni `<style>` en HTML**: todo va en `styles.css` (el CSP activo usa `style-src 'self'` sin `unsafe-inline`). El loader de GTM es externo (`gtm.js`) por la misma razón (`script-src` sin `unsafe-inline`).
- La galería usa un `iframe` de Facebook; requiere `frame-src ... https://www.facebook.com` en el CSP.
- Imágenes: ~150–250 KB, WebP con fallback JPG vía `<picture>`, `loading="lazy"` salvo el hero.
- Idioma: español (es-MX), tono comercial local.

## Despliegue

- No hay CI ni pipeline: se copian los archivos a `/var/www/aireleon` y se recarga Nginx. Detalles (snippet de headers, TLS, caché) en `DEPLOY_SECURITY.md`.
- Trampa de Nginx: un `location` con su propio `add_header` deja de heredar los headers del `server`; por eso el snippet se re-incluye en cada `location` con `add_header Cache-Control`. Los assets usan `expires` (no `add_header`) para heredar headers.
- `opencode.json` registra un plugin en una ruta de Windows (`C:/Users/David/...`) que no existe en Linux; si el plugin no carga, es esperado.

## Checklist de verificación

- `http://localhost:8080` carga con estilos y JS en 200; consola sin errores.
- Menú hamburguesa, acordeón FAQ, cotizador (mensaje pre-llenado) y animación reveal funcionan.
- `#faqList` y el JSON-LD `FAQPage` aparecen en el HTML (estáticos, no dependen de JS).
- Las 6 páginas locales abren con `200` y muestran su `<h1>`, breadcrumb y CTA de WhatsApp.
- Botones de WhatsApp abren `wa.me` con el mensaje y el número correctos.
