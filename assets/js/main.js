var WA = "525559645322";
var waLink = function(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); };

/* ---- services ---- */
var services = [
  {t:"Instalación de aire acondicionado",d:"Montaje completo en Naucalpan y Área Metropolitana. Instalación eléctrica, carga de gas y prueba de funcionamiento incluidos.",m:"Hola Aire León, quiero cotizar una INSTALACIÓN de aire acondicionado."},
  {t:"Mantenimiento de minisplit",d:"Limpieza profunda, revisión de gas, filtros y componentes para que tu minisplit enfríe mejor y dure más.",m:"Hola Aire León, quiero cotizar un MANTENIMIENTO de minisplit."},
  {t:"Reparación de aire acondicionado",d:"Diagnóstico y reparación de fugas, fallas eléctricas, equipo que no enfría, hace ruido o no enciende.",m:"Hola Aire León, mi aire acondicionado tiene una falla y quiero cotizar una REPARACIÓN."},
  {t:"Reubicación de equipo",d:"Movemos tu equipo a otra habitación o zona con la instalación completa que requiera el nuevo punto.",m:"Hola Aire León, quiero cotizar una REUBICACIÓN de mi aire acondicionado."},
  {t:"Reemplazo de equipo",d:"Retiramos tu equipo viejo e instalamos uno nuevo más eficiente, con conexión eléctrica y prueba final.",m:"Hola Aire León, quiero cotizar el REEMPLAZO de mi equipo de aire acondicionado."},
  {t:"Negocios, oficinas y comercios",d:"Instalación, mantenimiento y reparación para locales, oficinas y espacios comerciales en Naucalpan y CDMX.",m:"Hola Aire León, necesito servicio de aire acondicionado para NEGOCIO/OFICINA/LOCAL COMERCIAL."}
];
var svcIcons = [
  '<path d="M3 7h18v6H3z"/><path d="M6 16q2 3 4 0M11 16q2 3 4 0"/>',
  '<path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="4"/>',
  '<path d="M14 7l3-3 3 3-3 3M3 21l6-6"/><path d="M11 13l-2-2"/>',
  '<path d="M5 9l-3 3 3 3M19 9l3 3-3 3M9 5l3-3 3 3M9 19l3 3 3-3"/>',
  '<path d="M21 2v6h-6M3 22v-6h6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 12a9 9 0 0 1-15 6.7L3 16"/>',
  '<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>'
];
var svcGrid = document.getElementById('svcGrid');
if (svcGrid) { svcGrid.innerHTML = services.map(function(s,i){ return '\n  <article class="svc-card reveal">\n    <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+svcIcons[i]+'</svg></div>\n    <h3>'+s.t+'</h3><p>'+s.d+'</p>\n    <a class="lnk" data-event="click_whatsapp_service" href="'+waLink(s.m)+'" target="_blank" rel="noopener noreferrer">Cotizar por WhatsApp\n      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>\n  </article>'; }).join(''); }

/* ---- FAQ ---- */
var faqs = [
  {q:"¿Cuánto cuesta instalar un aire acondicionado?",a:"El precio depende del tipo de equipo, las toneladas/BTU, la distancia entre la unidad interior y exterior, la altura y la instalación eléctrica. Por eso damos una cotización aproximada por WhatsApp y confirmamos el precio final tras revisar los detalles."},
  {q:"¿Dan servicio en Naucalpan?",a:"Sí. Naucalpan es nuestra zona principal de operación. Atendemos instalación, mantenimiento, reparación y reubicación de aire acondicionado en todo Naucalpan y el Área Metropolitana."},
  {q:"¿También atienden CDMX?",a:"Sí, atendemos CDMX y el Área Metropolitana. Escríbenos tu colonia o municipio para confirmar la cobertura."},
  {q:"¿Hacen mantenimiento de minisplit?",a:"Sí. Realizamos limpieza profunda, revisión de gas, filtros y componentes para que tu minisplit enfríe correctamente y dure más."},
  {q:"¿Mi minisplit no enfría bien, qué puede ser?",a:"Lo más común es que necesite mantenimiento (limpieza y recarga de gas) o tenga una fuga o falla eléctrica. Escríbenos por WhatsApp con los síntomas y te orientamos para saber si requiere mantenimiento o reparación antes de agendar."},
  {q:"¿Qué tan rápido responden por WhatsApp?",a:"Respondemos en minutos durante nuestro horario de lunes a sábado de 8:00 a 19:00 h. Te damos orientación y cotización aproximada el mismo día que nos contactas."},
  {q:"¿Atienden oficinas y negocios?",a:"Sí. Damos servicio a casas, departamentos, oficinas, locales comerciales y negocios en Naucalpan y Área Metropolitana."},
  {q:"¿La cotización por WhatsApp tiene costo?",a:"No. La orientación y cotización aproximada por WhatsApp son gratis. El costo aplica al servicio que decidas realizar."},
  {q:"¿Pueden reubicar mi aire acondicionado?",a:"Sí. Movemos tu equipo a otra habitación o zona y realizamos la instalación completa que requiera el nuevo punto."},
  {q:"¿Qué datos necesito enviar para cotizar?",a:"Ayuda mucho indicar el tipo de servicio, tu ubicación (colonia o municipio), el tipo de inmueble, si ya tienes equipo, la cantidad de equipos y, si puedes, una foto del área."}
];
var faqList = document.getElementById('faqList');
if (faqList) { faqList.innerHTML = faqs.map(function(f,i){ return '\n  <div class="faq-item reveal">\n    <button class="faq-q" aria-expanded="false" aria-controls="fa'+i+'">'+f.q+'\n      <svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>\n    <div class="faq-a" id="fa'+i+'"><p>'+f.a+'</p></div>\n  </div>'; }).join(''); }
var faqSchema = document.getElementById('faqSchema');
if (faqSchema) { faqSchema.textContent = JSON.stringify({
  "@context":"https://schema.org","@type":"FAQPage",
  "mainEntity":faqs.map(function(f){ return {"@type":"Question","name":f.q,"acceptedAnswer":{"@type":"Answer","text":f.a}}; })
}); }
document.querySelectorAll('.faq-q').forEach(function(btn){
  btn.addEventListener('click',function(){
    var item=btn.parentElement,a=item.querySelector('.faq-a'),open=item.classList.toggle('open');
    btn.setAttribute('aria-expanded',open);
    a.style.maxHeight=open?a.scrollHeight+'px':0;
  });
});

/* ---- mobile menu ---- */
var burger=document.getElementById('burger'),menu=document.getElementById('mobileMenu');
if(burger && menu){
  burger.addEventListener('click',function(){var o=burger.classList.toggle('open');menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);});
  menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){burger.classList.remove('open');menu.classList.remove('open');burger.setAttribute('aria-expanded','false');});});
}

/* ---- quote builder -> WhatsApp with client-side hardening ---- */
var cleanInput = function(value, max) {
  max = max || 160;
  return String(value || '')
    .replace(/[<>`{}\[\]\\]/g, '')
    .replace(/https?:\/\/|www\./gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
};

var canSubmitQuote = function() {
  var key = 'aireleon_quote_last_submit';
  var now = Date.now();
  try {
    var last = Number(localStorage.getItem(key) || 0);
    if (now - last < 8000) return false;
    localStorage.setItem(key, String(now));
    return true;
  } catch(e) {
    return true;
  }
};

var quoteBtn = document.getElementById('quoteBtn');
if (quoteBtn) { quoteBtn.addEventListener('click',function(){
  if (!canSubmitQuote()) {
    alert('Espera unos segundos antes de volver a enviar la cotización.');
    return;
  }
  var g=function(id,max){return cleanInput(document.getElementById(id).value, max);};
  var v={serv:g('q-servicio',60),ub:g('q-ubicacion',80),inm:g('q-inmueble',40),eq:g('q-equipo',60),cant:g('q-cantidad',20),com:g('q-comentarios',400)};
  var m="Hola Aire León, quiero cotizar un servicio:\n";
  if(v.serv) m+="\n\u2022 Servicio: "+v.serv;
  if(v.ub)   m+="\n\u2022 Ubicación: "+v.ub;
  if(v.inm)  m+="\n\u2022 Inmueble: "+v.inm;
  if(v.eq)   m+="\n\u2022 Equipo: "+v.eq;
  if(v.cant) m+="\n\u2022 Cantidad de equipos: "+v.cant;
  if(v.com)  m+="\n\u2022 Comentarios: "+v.com;
  m+="\n\n¿Me pueden dar una cotización aproximada?";
  window.open(waLink(m),'_blank','noopener,noreferrer');
}); }

/* ---- scroll reveal ---- */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});

var yearEl = document.getElementById('year');
if (yearEl) { yearEl.textContent = new Date().getFullYear(); }

/* ---- share button ---- */
var shareBtn = document.getElementById('shareBtn');
if (shareBtn) {
  shareBtn.addEventListener('click', function(){
    var shareUrl = 'https://aireleon.com.mx/';
    var shareTitle = 'Aire León — Aire acondicionado en Naucalpan';
    var shareText = 'Instalación, mantenimiento y reparación de aire acondicionado en Naucalpan y Área Metropolitana. Cotiza gratis por WhatsApp.';
    if (navigator.share) {
      navigator.share({title: shareTitle, text: shareText, url: shareUrl}).catch(function(){});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(function(){
        alert('Enlace copiado al portapapeles');
      }, function(){
        window.prompt('Copia este enlace:', shareUrl);
      });
    } else {
      window.prompt('Copia este enlace:', shareUrl);
    }
  });
}
