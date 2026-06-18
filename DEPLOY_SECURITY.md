# Deploy Security Guide — Aire León

Guía para publicar la landing estática en VPS Ubuntu con Nginx, con hardening de servidor.

---

## 1. Estructura del proyecto

```
/var/www/aireleon/
├── index.html
├── robots.txt
├── sitemap.xml
├── README.md
├── DEPLOY_SECURITY.md
└── assets/
    ├── css/
    │   └── styles.css
    ├── js/
    │   └── main.js
    ├── logo-aire-leon.png
    └── (fotos futuras de galería)
```

Subir a `/var/www/aireleon` **exactamente** lo que necesita servirse.
Nada de `node_modules`, `.git`, ni herramientas que solo corren en local.

---

## 2. Archivos que NO deben llegar al root público

Bloquea desde Nginx (ver sección 9) y también revísalos antes de subir:

- `.git/` — historial del repo
- `.env` / `.env.*` — variables de entorno
- `*.zip` — comprimidos locales
- `*.bak` — backups generados por editores
- `*.sql` / `*.sql.gz` — dumps de base de datos
- `*.tar` / `*.tar.gz` / `*.tgz` — archivos empaquetados
- `*.7z` / `*.rar`
- Archivos de editor: `.vscode/`, `.idea/`, `*.swp`, `*~`
- `Thumbs.db`, `.DS_Store`
- Cualquier archivo que empiece por `.` salvo `.well-known/` (Certbot)

Regla práctica: si no lo visita un navegador real, no lo subas.

---

## 3. Snippet de headers de seguridad — `/etc/nginx/snippets/aireleon-security-headers.conf`

**¿Por qué un snippet?**

Nginx tiene un comportamiento importante con `add_header`: si un bloque `location` define su propio `add_header`, **deja de heredar** los `add_header` del nivel `server`. Esto significa que sin el snippet, `/assets/`, `/index.html`, `/robots.txt` y `/sitemap.xml` perderían todos los headers de seguridad porque esos `location` usan `add_header Cache-Control`.

La solución es extraer los headers de seguridad a un archivo separado e incluirlo con `include` en cada `location` que necesite tanto seguridad como caché.

Crea este archivo:

```nginx
# /etc/nginx/snippets/aireleon-security-headers.conf

add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), interest-cohort=()" always;

# CSP — permite self, Google Fonts, wa.me, facebook.com, GA4
add_header Content-Security-Policy
    "default-src 'self';
     style-src 'self' https://fonts.googleapis.com;
     font-src 'self' https://fonts.gstatic.com;
     img-src 'self' data:;
     connect-src 'self' https://wa.me https://api.whatsapp.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com;
     frame-src 'self' https://wa.me https://www.facebook.com https://web.facebook.com;
     form-action 'self';
     base-uri 'self';
     script-src 'self' https://*.googletagmanager.com;
     upgrade-insecure-requests;
    " always;

# HSTS — activar SOLO después de confirmar HTTPS estable (ver sección 7)
# add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
```

---

## 4. Configuración Nginx — `/etc/nginx/sites-available/aireleon`

```nginx
# ---- HTTP → HTTPS redirect (Certbot lo ajusta luego) ----
server {
    listen 80;
    listen [::]:80;
    server_name aireleon.com.mx www.aireleon.com.mx;

    # Necesario para el reto ACME de Certbot
    location /.well-known/acme-challenge/ {
        root /var/www/aireleon;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

# ---- HTTPS host principal ----
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name aireleon.com.mx www.aireleon.com.mx;

    root /var/www/aireleon;
    index index.html;

    # Certificados — los escribe Certbot automáticamente
    # ssl_certificate     /etc/letsencrypt/live/aireleon.com.mx/fullchain.pem;
    # ssl_certificate_key /etc/letsencrypt/live/aireleon.com.mx/privkey.pem;
    # ssl_trusted_certificate /etc/letsencrypt/live/aireleon.com.mx/chain.pem;

    # ---- TLS hardening ----
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;
    ssl_session_tickets off;
    ssl_stapling on;
    ssl_stapling_verify on;
    resolver 1.1.1.1 8.8.8.8 valid=300s;
    resolver_timeout 5s;

    # Security headers a nivel server (para rutas sin add_header propio)
    include snippets/aireleon-security-headers.conf;

    # ---- Caché ----
    # Assets con caché largo (1 año)
    location /assets/ {
        include snippets/aireleon-security-headers.conf;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # index.html sin caché agresivo (ETag + validación)
    location = /index.html {
        include snippets/aireleon-security-headers.conf;
        add_header Cache-Control "public, max-age=0, must-revalidate";
    }

    # Robots y sitemap: 1 día
    location = /robots.txt {
        include snippets/aireleon-security-headers.conf;
        expires 1d;
        add_header Cache-Control "public";
    }
    location = /sitemap.xml {
        include snippets/aireleon-security-headers.conf;
        expires 1d;
        add_header Cache-Control "public";
    }

    # ---- Bloquear archivos sensibles ----
    location ~ /\. {
        deny all;
        access_log off;
        log_not_found off;
        return 404;
    }

    location ~* \.(env|sql|sqlite|db|bak|backup|old|orig|zip|tar|tar\.gz|tgz|7z|rar|log)$ {
        deny all;
        access_log off;
        log_not_found off;
        return 404;
    }

    location ~* \.(swp|swo|save|saved|tmp|temp)$ {
        deny all;
        access_log off;
        log_not_found off;
        return 404;
    }

    # Bloquear acceso directo a .well-known salvo acme-challenge
    location ^~ /.well-known/ {
        location = /.well-known/acme-challenge/ { }
        return 404;
    }

    # Gzip
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/html text/css application/javascript application/json image/svg+xml;
}
```

> **Importante:** El snippet se incluye en el nivel `server` (cubre la raíz `/` y rutas no interceptadas por un `location`) y también **dentro de cada `location` que use `add_header Cache-Control`**. Esto garantiza que los headers de seguridad estén presentes en absolutamente todas las respuestas del sitio.

---

## 5. Headers de seguridad — desglose

| Header | Valor | Razón |
|--------|-------|-------|
| `X-Content-Type-Options` | `nosniff` | Evita que el navegador adivine el MIME type |
| `X-Frame-Options` | `SAMEORIGIN` | Previene clickjacking (nadie embeberá esta landing, pero es sano) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Envía referrer solo a HTTPS, sin path completo a externos |
| `Permissions-Policy` | cámara/mic/geo denegados | Esta landing no necesita esos permisos. `interest-cohort=()` desactiva FLoC. |
| `Content-Security-Policy` | ver sección 6 | Restringe qué recursos puede cargar el navegador |
| `Strict-Transport-Security` | comentado, activar después | Fuerza HTTPS para todo el dominio (ver sección 7) |

---

## 6. CSP — permisos y justificación

```
default-src 'self';                ← todo por defecto solo del propio dominio
style-src 'self'                   ← assets/css/styles.css
           https://fonts.googleapis.com;  ← hojas de Google Fonts
font-src 'self' https://fonts.gstatic.com; ← archivos .woff2 de fuentes
img-src 'self' data:;              ← imágenes locales
connect-src 'self' https://wa.me   ← links wa.me (navegador no hace fetch real aquí,
           https://api.whatsapp.com;      pero incluirlo no rompe nada)
frame-src 'self' https://wa.me;    ← por si WhatsApp usa iframe en algún momento
form-action 'self';                ← evita form hijacking a dominios externos
base-uri 'self';                   ← previene inyección de <base>
script-src 'self';                 ← assets/js/main.js
upgrade-insecure-requests;         ← auto-HTTP→HTTPS en recursos
```

Notas:
- CSS y JS están en archivos externos (`assets/css/styles.css`, `assets/js/main.js`). Ya **no** se usa `'unsafe-inline'` en CSP porque no hay `<style>` ni `<script>` inline funcional en el HTML.
- Los únicos `<script>` inline que quedan son los bloques JSON-LD (`type="application/ld+json"`), que no ejecutan JavaScript y no requieren entrada en `script-src`.
- Facebook está cargado solo como `href` (enlace normal), no como recurso embebido. No necesita entrada en CSP porque `default-src` no cubre navegación del usuario.
- `wa.me` es un enlace `href` de navegación, no un fetch/ajax. La CSP solo lo necesita en `frame-src`/`connect-src` si se usara como iframe o fetch, lo cual no ocurre. Incluirlo por completitud no rompe nada.
- Los SVG inline dentro del HTML no requieren entrada propia en CSP: se rigen por `default-src 'self'`.
- **Sobre el bloque `<script type="application/ld+json">` vacío rellenado por JS:** `textContent` no ejecuta código, por lo que la CSP lo trata igual que cualquier bloque JSON-LD estático. No requiere `unsafe-inline`. Si algún navegador o CDN WAF bloqueara este bloque en producción, la solución preferida es agregar un hash CSP del bloque resultado. Nunca reactivar `unsafe-inline` para `script-src`; si fuera absolutamente necesario como último recurso temporal, hacerlo solo en `script-src` con justificación documentada.

---

## 7. HSTS — activar solo después de confirmar HTTPS

NO descomentes la línea de `Strict-Transport-Security` antes de verificar que HTTPS funciona perfectamente con Certbot. Un HSTS mal configurado puede romper el sitio por meses.

**Procedimiento seguro:**

1. Despliega Nginx solo con HTTP (bloque server puerto 80).
2. Ejecuta `certbot --nginx -d aireleon.com.mx -d www.aireleon.com.mx`.
3. Confirma que `https://aireleon.com.mx` carga sin errores.
4. Confirma redirect HTTP → HTTPS.
5. Espera 24–48h con tráfico real para asegurar estabilidad.
6. Descomenta la línea HSTS en `/etc/nginx/snippets/aireleon-security-headers.conf`.
7. `sudo nginx -t && sudo systemctl reload nginx`.

---

## 8. Caché — reglas

| Recurso | Cache-Control | Razón |
|---------|---------------|-------|
| `/assets/css/*.css` | `public, immutable` + `expires 1y` | CSS externo. Si cambia, se usa cache-busting con query string o nuevo nombre. |
| `/assets/js/*.js` | `public, immutable` + `expires 1y` | JS externo. Misma estrategia que el CSS. |
| `/assets/*.png` | `public, immutable` + `expires 1y` | PNG/WebP no cambian nunca. Si cambia la imagen, cambia el nombre del archivo. |
| `/index.html` | `public, max-age=0, must-revalidate` | Siempre pedir versión fresca. ETag permite 304 si no cambió. |
| `/robots.txt` | `public` + `expires 1d` | Los crawlers lo leen seguido. 1 día es suficiente. |
| `/sitemap.xml` | `public` + `expires 1d` | Igual que robots. |

> **Nota sobre cache-busting:** si actualizas `styles.css` o `main.js`, agrega un query string en el `<link>` o `<script>` del `index.html` para forzar la recarga en clientes que tengan la versión cacheada. Ejemplo: `styles.css?v=2`. En esta landing no se usa porque es estática y los cambios son poco frecuentes, pero es buena práctica tenerlo presente.

---

## 9. Bloqueo de archivos sensibles — confirmación

Desde Nginx, las reglas `deny all` cubren:

| Patrón | Ejemplos bloqueados |
|--------|---------------------|
| `/\.` | `.git/`, `.env`, `.htaccess`, `.well-known/*` (salvo acme-challenge) |
| `*.env` | `.env`, `.env.production` |
| `*.sql` / `*.sqlite` / `*.db` | dumps, bases de datos locales |
| `*.bak` / `*.old` / `*.orig` | backups de editor |
| `*.zip` / `*.tar` / `*.tar.gz` / `*.tgz` / `*.7z` / `*.rar` | comprimidos |
| `*.log` | logs de build |
| `*.swp` / `*.swo` / `*.tmp` / `*.temp` | temporales de editor |

Prueba desde afuera:
```bash
curl -I https://aireleon.com.mx/.git/config
# Debe devolver HTTP 404
```

---

## 10. Comandos — paso a paso

```bash
# ---- 1. Crear carpeta en el VPS ----
ssh usuario@TU_VPS
sudo mkdir -p /var/www/aireleon /etc/nginx/snippets
sudo chown -R $USER:$USER /var/www/aireleon

# ---- 2. Copiar archivos desde tu equipo local ----
scp index.html robots.txt sitemap.xml usuario@TU_VPS:/var/www/aireleon/
scp assets/logo-aire-leon.png usuario@TU_VPS:/var/www/aireleon/assets/
scp assets/css/styles.css usuario@TU_VPS:/var/www/aireleon/assets/css/
scp assets/js/main.js usuario@TU_VPS:/var/www/aireleon/assets/js/

# ---- 3. Crear snippet de security headers ----
sudo nano /etc/nginx/snippets/aireleon-security-headers.conf
# Pega el contenido de la sección 3 de esta guía.
# Guarda (Ctrl+O, Ctrl+X).

# ---- 4. Crear archivo de sitio Nginx ----
sudo nano /etc/nginx/sites-available/aireleon
# Pega el contenido completo de la sección 4 de esta guía.
# Deja comentadas las líneas ssl_certificate* y HSTS (en el snippet).
# Guarda (Ctrl+O, Ctrl+X).

# ---- 5. Activar el sitio ----
sudo ln -sf /etc/nginx/sites-available/aireleon /etc/nginx/sites-enabled/aireleon
sudo rm -f /etc/nginx/sites-enabled/default   # quitar default si existe

# ---- 6. Probar y recargar ----
sudo nginx -t
sudo systemctl reload nginx

# ---- 7. Certificado SSL con Certbot ----
sudo apt update && sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d aireleon.com.mx -d www.aireleon.com.mx
# Seguir instrucciones interactivas (email, aceptar TOS, elegir redirect).

# ---- 8. Verificar renovación automática ----
sudo certbot renew --dry-run
# Certbot instala un systemd timer automáticamente.
# Confirmar con: systemctl list-timers | grep certbot

# ---- 9. Activar HSTS (solo después de 24-48h con HTTPS estable) ----
sudo nano /etc/nginx/snippets/aireleon-security-headers.conf
# Descomentar la línea: add_header Strict-Transport-Security "..."
sudo nginx -t && sudo systemctl reload nginx

# ---- QA LOCAL (antes de subir al VPS) ----
# Usar SIEMPRE python -m http.server, nunca Live Server de VS Code.
# Live Server inyecta automáticamente un <script> de desarrollo en el HTML
# que aparece en DevTools pero NO forma parte del index.html real.
# Esto puede dar falsos positivos de "script inline" al revisar seguridad.
python -m http.server 8080
# Abrir: http://localhost:8080
```

---

## 11. Checklist de verificación post-deploy

| Prueba | Comando / Acción | Esperado |
|--------|-------------------|----------|
| HTTPS carga | Abrir `https://aireleon.com.mx` en navegador | Carga sin errores mixtos |
| HTTP redirige | Abrir `http://aireleon.com.mx` | Redirige a HTTPS |
| www redirige | Abrir `https://www.aireleon.com.mx` | Carga (o redirige a sin www) |
| WhatsApp abre | Click en cualquier botón verde de cotizar | Abre wa.me con mensaje pre-llenado |
| Sitemap carga | `curl -I https://aireleon.com.mx/sitemap.xml` | HTTP 200, Content-Type: application/xml |
| Robots carga | `curl -I https://aireleon.com.mx/robots.txt` | HTTP 200, Content-Type: text/plain |
| `.git` bloqueado | `curl -I https://aireleon.com.mx/.git/config` | HTTP 404 |
| `.env` bloqueado | `curl -I https://aireleon.com.mx/.env` | HTTP 404 |
| Headers en `/` | `curl -I https://aireleon.com.mx/` | X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Content-Security-Policy, Permissions-Policy visibles |
| Headers en `/assets/logo-aire-leon.png` | `curl -I https://aireleon.com.mx/assets/logo-aire-leon.png` | Mismos 5 headers de seguridad visibles (el snippet los incluye) |
| Headers en `/assets/css/styles.css` | `curl -I https://aireleon.com.mx/assets/css/styles.css` | HTTP 200 + headers de seguridad visibles |
| Headers en `/assets/js/main.js` | `curl -I https://aireleon.com.mx/assets/js/main.js` | HTTP 200 + headers de seguridad visibles |
| Headers en `/robots.txt` | `curl -I https://aireleon.com.mx/robots.txt` | Mismos 5 headers de seguridad visibles |
| Headers en `/sitemap.xml` | `curl -I https://aireleon.com.mx/sitemap.xml` | Mismos 5 headers de seguridad visibles |
| HSTS presente | `curl -I https://aireleon.com.mx/` (después de activar) | Strict-Transport-Security visible |
| CSP sin unsafe-inline | `curl -I https://aireleon.com.mx/` | Content-Security-Policy **no** contiene `unsafe-inline` (CSS y JS son externos) |
| OG Preview | Compartir URL en WhatsApp/Facebook (cuando `og-image.jpg` exista) | Aparece título, descripción e imagen |
| Logo visible | Inspeccionar header y footer | Logo PNG carga sin distorsión |
| Cotizador envía | Llenar formulario y click en Enviar | Abre WhatsApp con datos sanitizados |
| Sin errores consola | F12 → Consola en navegador | Sin errores rojos (puede haber info de CSP) |
| `localhost` no aparece | Inspeccionar HTML/CSS/JS | No hay referencias a `localhost` ni `127.0.0.1` |

> **¿Por qué verificar headers en todas estas rutas?** Porque el bug de herencia de `add_header` en Nginx es silencioso. Si un `location` usa `add_header` sin el `include` del snippet, esa ruta se sirve sin headers de seguridad. Verificar `/`, `/assets/...` (CSS, JS, imágenes), `/robots.txt` y `/sitemap.xml` cubre todos los `location` con `add_header Cache-Control`.

---

## Notas finales

- Esta guía asume Ubuntu 20.04/22.04/24.04 LTS con Nginx instalado (`sudo apt install -y nginx`).
- Si migras de dominio, actualiza: canonical en `index.html`, OG, JSON-LD, `sitemap.xml` y `robots.txt`.
- El archivo `og-image.jpg` (1200×630px) es necesario para previews en redes sociales. Sin él, WhatsApp/Facebook mostrarán la página sin imagen de previsualización.
- Antes de activar HSTS, verifica que `https://` funcione para ambos `aireleon.com.mx` y `www.aireleon.com.mx`.
