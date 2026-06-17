# Aire León — Landing (Fase 1)

Landing mobile-first estática para captar leads por WhatsApp.
Sin build, sin dependencias de servidor. CSS y JS externos, sin frameworks.

## Estructura del proyecto

```
aire-leon/
├── index.html              ← HTML semántico, JSON-LD, OG tags
├── robots.txt
├── sitemap.xml
├── README.md
├── DEPLOY_SECURITY.md      ← guía de despliegue seguro con Nginx
└── assets/
    ├── css/
    │   └── styles.css      ← todos los estilos (mobile-first, responsive)
    ├── js/
    │   └── main.js         ← toda la lógica (cotizador, FAQ, menú, reveal)
    ├── logo-aire-leon.png  ← logo del negocio (44×44 en header/footer)
    ├── og-image.jpg        ← (pendiente) imagen 1200×630 para compartir
    └── img/
        └── (fotos futuras de galería)
```

## Probar localmente

```bash
# Desde la raíz del proyecto
python -m http.server 8080
```

Abrir `http://localhost:8080` en el navegador.

## Checklist local

- [ ] Página abre en `http://localhost:8080`
- [ ] Estilos cargan (`assets/css/styles.css` → HTTP 200)
- [ ] JS carga (`assets/js/main.js` → HTTP 200)
- [ ] Menú hamburguesa abre/cierra en mobile
- [ ] FAQ acordeón expande/colapsa
- [ ] Botones WhatsApp abren `wa.me` con mensaje pre-llenado
- [ ] Cotizador arma mensaje y abre WhatsApp
- [ ] Rate limit bloquea reenvío en < 8 segundos
- [ ] Scroll reveal anima secciones al hacer scroll
- [ ] Consola del navegador sin errores rojos
- [ ] Logo visible en header (sticky) y footer
- [ ] No hay CSS inline grande en `index.html`
- [ ] No hay JS funcional inline en `index.html`

## Qué cambiar antes de publicar
1. **WhatsApp**: ya configurado a `525559645322`. Si cambia, busca y reemplaza ese número en `main.js` e `index.html`.
2. **Dominio**: reemplaza `https://aireleon.com.mx/` (canonical, OG, JSON-LD, sitemap, robots) por tu dominio real.
3. **Logo**: `assets/logo-aire-leon.png` ya es el logo real. Si cambia, reemplaza el archivo.
4. **Fotos**: cambia los `<figure class="gal-item">` de la galería por imágenes reales (mantén el `aria-label`/`alt` descriptivo). Usa `loading="lazy"` y comprime (~150–250 KB c/u, WebP de preferencia). Colócalas en `assets/img/`.
5. **OG image**: crea `og-image.jpg` (1200×630) en `assets/` y actualiza `og:image` en `index.html`.
6. **Horario**: ajusta `openingHoursSpecification` en el JSON-LD si aplica.

## Desplegar en tu VPS (Nginx)

Ver guía completa en [`DEPLOY_SECURITY.md`](DEPLOY_SECURITY.md).

## Tracking (data-event)
Los CTA ya llevan `data-event`. Para medir, engancha un listener a `[data-event]`
y envía el evento a GA4 / Meta Pixel / tu endpoint:
```js
document.querySelectorAll('[data-event]').forEach(function(el){
  el.addEventListener('click',function(){
    if (window.gtag) window.gtag('event', el.dataset.event);
  });
});
```

## Siguiente fase
- Fase 2: Google Business Profile (negocio de área de servicio).
- Fase 3: páginas SEO locales (migrar a Astro + Tailwind, ya hay slugs reservados en el sitemap).
