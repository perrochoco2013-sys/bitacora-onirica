// El contenido vive en /contenido/*.json y se edita desde el panel. No hace falta tocar este archivo.
const $ = (s, d = document) => d.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const enlace = u => /^(https?:\/\/|\/)/i.test(u || '') ? esc(u) : '#';
const parrafos = t => String(t ?? '').split(/\n\s*\n/).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
const fondo = u => `style="background-image:url(&quot;${enlace(u)}&quot;)"`;
const slug = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cargar = n => fetch(`/contenido/${n}.json`, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(n); return r.json(); });
const lista = x => Array.isArray(x) ? x : [];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const fechaLarga = f => { const d = new Date(f + 'T00:00:00Z'); if (dic) return d.toLocaleDateString(idioma === 'pt' ? 'pt-BR' : 'en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }); return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`; };
// Novedades: lo que tenga «Novedad desde» en el panel se anuncia durante 30 días y después se quita solo
const DIAS_NUEVO = 30;
const esNuevo = e => {
  if (!e.publicado || !/^\d{4}-\d\d-\d\d/.test(e.novedad || '')) return false;
  const h = new Date(), dias = (Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()) - Date.parse(String(e.novedad).slice(0, 10) + 'T00:00:00Z')) / 864e5;
  return dias >= 0 && dias < DIAS_NUEVO;
};
const nuevo = si => si ? ` <span class="nuevo">${tr('Nuevo')}</span>` : '';
function novedades(temas, s) {
  const de = (x, escritos, k) => lista(escritos).filter(esNuevo).map(e => ({ titulo: e.titulo, desde: String(e.novedad), lugar: [x.titulo, k && (k.nombre || k.titulo)].filter(Boolean).join(' · '), imagen: e.imagen || k?.imagen || x.imagen, url: `/tema?t=${encodeURIComponent(x.direccion)}${k ? `&d=${k.ruta}` : ''}&e=${e.ruta}` }));
  return temas.flatMap(x => [...de(x, x.escritos), ...lista(s[x.direccion]?.divisiones).filter(k => k.publicada !== false && k.titulo).flatMap(k => de(x, k.suenos, k))])
    .sort((m, n) => n.desde.localeCompare(m.desde)).slice(0, 9);
}
const sinMovimiento =matchMedia('(prefers-reduced-motion: reduce)');
const quieto = () => sinMovimiento.matches || document.documentElement.classList.contains('quieto');

// ---------- Idioma: la base es español. Los otros salen de contenido/ingles.json y contenido/portugues.json (textos editables) y de INTERFAZ (botones y avisos) ----------
// Lo que no tenga traducción se muestra en español. Un enlace con ?lang=en o ?lang=pt abre la página en ese idioma.
const INTERFAZ = { en: {
  'Temas': 'Topics', 'Menú': 'Menu', 'Inicio': 'Home', 'Contacto': 'Contact', 'Tienda': 'Shop', 'Música': 'Music', 'Principal': 'Main', 'Panel': 'Editor', 'Redes': 'Social media',
  'Contacto por WhatsApp': 'Contact on WhatsApp', 'inicio': 'home', 'Secciones de la página': 'Page sections', 'Encender la música': 'Turn music on', 'Apagar la música': 'Turn music off',
  'Hola, te escribo desde': 'Hi, I am writing from', 'Tengo una consulta.': 'I have a question.', 'Tengo una consulta sobre:': 'I have a question about:',
  'Explorar los sueños': 'Explore dreams', 'Pausar movimiento': 'Pause motion', 'Reanudar movimiento': 'Resume motion', 'Presentación': 'Introduction', 'Desliza para ver más': 'Swipe to see more', 'Anterior': 'Previous', 'Siguiente': 'Next',
  'Entrar sin música': 'Enter without music', 'Los productos son de ejemplo.': 'Products shown are samples.', 'Falta agregar el número de WhatsApp en el panel.': 'The WhatsApp number is missing.', 'Prototipo:': 'Prototype:',
  'Agotado por ahora': 'Sold out for now', 'Pedir por WhatsApp': 'Order on WhatsApp',
  'Origen': 'Origin', 'Otros nombres': 'Other names', 'Otros datos': 'Other facts', 'Parte empleada': 'Part used', 'Polaridad': 'Polarity', 'Propiedades': 'Properties', 'Formatos': 'Formats', 'Uso onírico': 'Dream use', 'Precauciones': 'Precautions',
  'Fichas de plantas': 'Plant profiles', 'Biotipo': 'Plant type', 'Hierba.': 'Herb.', 'Ver foto en grande': 'View larger photo', 'Foto anterior': 'Previous photo', 'Foto siguiente': 'Next photo', 'En preparación': 'In progress', 'Esta ficha está en preparación.': 'This profile is in progress.', '← Ver todas las plantas': '← See all plants',
  'No encontramos esta página': 'We could not find this page', 'Ver todos los temas': 'See all topics', '← Ver todos los temas': '← See all topics', 'Estás en': 'You are here', 'En este escrito': 'In this article', 'Divisiones de sueños': 'Types of dreams', '← Ver todas las divisiones': '← See all types of dreams', 'Muy pronto habrá sueños en esta división.': 'Dreams of this type are coming soon.',
  'Próximamente': 'Coming soon', 'Muy pronto habrá escritos sobre este tema.': 'Articles on this topic are coming soon.',
  'Preguntas frecuentes': 'Frequently asked questions', 'Cerrar': 'Close', 'Elige una pregunta': 'Pick a question', 'Hacer otra pregunta': 'Ask another question', 'Hablar por WhatsApp': 'Chat on WhatsApp', 'Fuentes:': 'Sources:',
  'Dejar mi reseña en Google': 'Leave a review on Google', 'Todavía no hay reseñas. ¡La tuya puede ser la primera!': 'No reviews yet. Yours could be the first!', 'Reseña de Google': 'Google review', 'Ver todas las reseñas en Google': 'See all reviews on Google', 'de 5 estrellas': 'out of 5 stars',
  'origen, usos tradicionales y precauciones de esta planta relacionada con los sueños.': 'origin, traditional uses and precautions of this dream-related plant.',
  'Novedades': 'What’s new', 'Nuevo': 'New',
  'Saltar al contenido': 'Skip to content', 'No pudimos cargar la página': 'We could not load the page', 'Vuelve a intentarlo en un momento.': 'Please try again in a moment.'
}, pt: {
  'Temas': 'Temas', 'Menú': 'Menu', 'Inicio': 'Início', 'Contacto': 'Contato', 'Tienda': 'Loja', 'Música': 'Música', 'Principal': 'Principal', 'Panel': 'Painel', 'Redes': 'Redes sociais',
  'Contacto por WhatsApp': 'Contato pelo WhatsApp', 'inicio': 'início', 'Secciones de la página': 'Seções da página', 'Encender la música': 'Ligar a música', 'Apagar la música': 'Desligar a música',
  'Hola, te escribo desde': 'Olá, escrevo a partir do site', 'Tengo una consulta.': 'Tenho uma dúvida.', 'Tengo una consulta sobre:': 'Tenho uma dúvida sobre:',
  'Explorar los sueños': 'Explorar os sonhos', 'Pausar movimiento': 'Pausar movimento', 'Reanudar movimiento': 'Retomar movimento', 'Presentación': 'Apresentação', 'Desliza para ver más': 'Deslize para ver mais', 'Anterior': 'Anterior', 'Siguiente': 'Próximo',
  'Entrar sin música': 'Entrar sem música', 'Los productos son de ejemplo.': 'Os produtos são exemplos.', 'Falta agregar el número de WhatsApp en el panel.': 'Falta o número de WhatsApp.', 'Prototipo:': 'Protótipo:',
  'Agotado por ahora': 'Esgotado no momento', 'Pedir por WhatsApp': 'Pedir pelo WhatsApp',
  'Origen': 'Origem', 'Otros nombres': 'Outros nomes', 'Otros datos': 'Outros dados', 'Parte empleada': 'Parte utilizada', 'Polaridad': 'Polaridade', 'Propiedades': 'Propriedades', 'Formatos': 'Formatos', 'Uso onírico': 'Uso onírico', 'Precauciones': 'Precauções',
  'Fichas de plantas': 'Fichas de plantas', 'Biotipo': 'Biótipo', 'Hierba.': 'Erva.', 'Ver foto en grande': 'Ver foto ampliada', 'Foto anterior': 'Foto anterior', 'Foto siguiente': 'Próxima foto', 'En preparación': 'Em preparação', 'Esta ficha está en preparación.': 'Esta ficha está em preparação.', '← Ver todas las plantas': '← Ver todas as plantas',
  'No encontramos esta página': 'Não encontramos esta página', 'Ver todos los temas': 'Ver todos os temas', '← Ver todos los temas': '← Ver todos os temas', 'Estás en': 'Você está em', 'En este escrito': 'Neste texto', 'Divisiones de sueños': 'Tipos de sonhos', '← Ver todas las divisiones': '← Ver todos os tipos de sonhos', 'Muy pronto habrá sueños en esta división.': 'Muito em breve haverá sonhos deste tipo.',
  'Próximamente': 'Em breve', 'Muy pronto habrá escritos sobre este tema.': 'Muito em breve haverá textos sobre este tema.',
  'Preguntas frecuentes': 'Perguntas frequentes', 'Cerrar': 'Fechar', 'Elige una pregunta': 'Escolha uma pergunta', 'Hacer otra pregunta': 'Fazer outra pergunta', 'Hablar por WhatsApp': 'Falar pelo WhatsApp', 'Fuentes:': 'Fontes:',
  'Dejar mi reseña en Google': 'Deixar minha avaliação no Google', 'Todavía no hay reseñas. ¡La tuya puede ser la primera!': 'Ainda não há avaliações. A sua pode ser a primeira!', 'Reseña de Google': 'Avaliação do Google', 'Ver todas las reseñas en Google': 'Ver todas as avaliações no Google', 'de 5 estrellas': 'de 5 estrelas',
  'origen, usos tradicionales y precauciones de esta planta relacionada con los sueños.': 'origem, usos tradicionais e precauções desta planta relacionada com os sonhos.',
  'Novedades': 'Novidades', 'Nuevo': 'Novo',
  'Saltar al contenido': 'Ir para o conteúdo', 'No pudimos cargar la página': 'Não conseguimos carregar a página', 'Vuelve a intentarlo en un momento.': 'Tente novamente em um momento.'
} };
const IDIOMAS = { es: ['Español', 'Idioma: español'], en: ['English', 'Language: English'], pt: ['Português', 'Idioma: português'] };
let dic = null, idioma = 'es', disponibles = ['es'];
const clave = t => t.replace(/\r/g, '').trim();
// Si el texto completo no está traducido, se traduce línea por línea: así un cambio en una línea no deja todo en español
const tr = t => dic && typeof t === 'string' ? dic.get(clave(t)) ?? (t.includes('\n') ? t.split('\n').map(l => dic.get(clave(l)) ?? l).join('\n') : t) : t;
// Cada texto puede llevar su traducción al lado, en los grupos «ingles» y «portugues» del mismo elemento. Si está vacía, se busca en la lista general
const GRUPOS = { en: 'ingles', pt: 'portugues' };
const conTexto = v => typeof v === 'string' && v.replace(/<[^>]*>|&nbsp;/g, '').trim() !== '';
function traducir(x) {
  if (typeof x === 'string') return tr(x);
  if (Array.isArray(x)) return x.map(traducir);
  if (!x || typeof x !== 'object') return x;
  const propias = x[GRUPOS[idioma]] || {};
  const una = (v, t) => conTexto(t) ? t : Array.isArray(v) && Array.isArray(t) ? v.map((y, n) => una(y, t[n])) : traducir(v);
  return Object.fromEntries(Object.entries(x).filter(([k]) => !Object.values(GRUPOS).includes(k)).map(([k, v]) => [k, ['ruta', 'direccion', 'enlace'].includes(k) ? v : una(v, propias[k])]));
}
const idiomaElegido = () => {
  const pedido = new URLSearchParams(location.search).get('lang'), q = pedido && (Object.keys(IDIOMAS).find(k => k === pedido.slice(0, 2).toLowerCase()) || 'es');
  try { if (q) localStorage.setItem('idioma', q); return q || localStorage.getItem('idioma') || 'es'; } catch { return q || 'es'; }
};
const BANDERAS = {
  es: '<svg class="bandera" viewBox="0 0 30 20" aria-hidden="true"><path fill="#aa151b" d="M0 0h30v20H0z"/><path fill="#f1bf00" d="M0 5h30v10H0z"/><path fill="#aa151b" d="M7.5 7.5h4v3a2 2 0 0 1-4 0z"/><path fill="#c8b1ab" d="M5.700 7.500h1v5h-1zM12.300 7.500h1v5h-1z"/><path fill="#aa151b" d="M8 6h3v1H8z"/></svg>',
  en: '<svg class="bandera" viewBox="0 0 30 20" aria-hidden="true"><path fill="#fff" d="M0 0h30v20H0z"/><path stroke="#b22234" stroke-width="1.540" d="M0 .77h30M0 3.850h30M0 6.920h30M0 10h30M0 13.080h30M0 16.150h30M0 19.230h30"/><path fill="#3c3b6e" d="M0 0h13v10.770H0z"/><path stroke="#fff" stroke-width="1.100" stroke-linecap="round" stroke-dasharray="0 2.600" d="M1.300 1.700h11M2.600 3.550h9M1.300 5.400h11M2.600 7.250h9M1.300 9.100h11"/></svg>',
  pt: '<svg class="bandera" viewBox="0 0 30 20" aria-hidden="true"><path fill="#009739" d="M0 0h30v20H0z"/><path fill="#fedd00" d="M15 2.200 27.400 10 15 17.800 2.600 10z"/><circle cx="15" cy="10" r="4.200" fill="#012169"/><path fill="none" stroke="#fff" stroke-width=".9" d="M11 9.200c2.900-.5 5.700.3 7.800 2.500"/></svg>'
};
const selectorIdioma = idiomas => {
  return `<details class="idioma"><summary aria-label="${IDIOMAS[idioma][1]}">${BANDERAS[idioma]}<b>${idioma.toUpperCase()}</b><svg class="flecha" viewBox="0 0 12 8" aria-hidden="true"><path d="m1.500 1.500 4.500 4.500 4.500-4.500"/></svg></summary>
    <div>${idiomas.map(k => `<button type="button" lang="${k}" ${k === idioma ? 'aria-current="true"' : ''}>${BANDERAS[k]}${IDIOMAS[k][0]}</button>`).join('')}</div></details>`;
};
function cambiarIdioma(nuevo) {
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  try { localStorage.setItem('idioma', nuevo); } catch { url.searchParams.set('lang', nuevo); }
  if (url.href === location.href) location.reload(); else { history.replaceState(null, '', url); location.reload(); }
}
const precio = v => idioma === 'en' ? String(v).replace(/(\d)\.(?=\d{3}\b)/g, '$1,') : v;

const ICONOS = {
  novedades: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3.500 13 9l5.500 2-5.500 2-2 5.500L9 13l-5.500-2L9 9z" fill="currentColor"/><path d="M18.500 15.500l.9 2.100 2.100.9-2.100.9-.9 2.100-.9-2.100-2.100-.9 2.100-.9z" fill="currentColor"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.500" y="5.500" width="19" height="13" rx="4"/><path d="M10.200 9.200v5.600l4.800-2.800z" fill="currentColor"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="16.8" cy="7.2" r=".8" fill="currentColor"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>'
};
const DIBUJOS = {
  frasco: '<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M51 14c0-8 18-8 18 0v16H51zM45 30h30v14H45zM50 44v12c-14 5-22 14-22 28v44c0 8 5 12 12 12h40c7 0 12-4 12-12V84c0-14-8-23-22-28V44"/><path d="M28 92c11-6 21 6 32 0s21-6 32 0"/><path d="M60 128v-26M60 116c-10 0-14-6-14-13 9 0 14 5 14 13zM60 110c10 0 14-6 14-13-9 0-14 5-14 13z"/></svg>',
  libro: '<svg viewBox="0 0 150 150" aria-hidden="true"><path d="M75 62c-14-11-34-14-57-12v66c23-2 43 1 57 12 14-11 34-14 57-12V50c-23-2-43 1-57 12zM75 62v66"/><path d="M84 14a17 17 0 1 0 12 27 14 14 0 0 1-12-27z"/><path d="M32 68c11 0 20 2 29 6M32 84c11 0 20 2 29 6M118 68c-11 0-20 2-29 6M118 84c-11 0-20 2-29 6"/></svg>'
};

function marco(a, i, temas, g, r, idiomas, nuevos) {
  const actual = new URLSearchParams(location.search).get('t'), conMusica = a.musica?.activa, conTienda = g.activa;
  // La barra sigue el orden de la portada y usa los mismos títulos que se editan en el panel
  const pestanas = temas.filter(x => x.en_barra);
  const secciones = [['/#mundo-onirico', lista(i.carrusel)[0]?.titulo], ['/#temas', i.titulo_temas, actual && !pestanas.some(x => x.direccion === actual)], ...pestanas.map(x => [`/tema?t=${encodeURIComponent(x.direccion)}`, x.titulo, x.direccion === actual]), ['/#tienda', conTienda && g.titulo], ['/#valor', i.valor.titulo], ['/#contacto', i.creadora.menu || tr('Sobre mí')], ['/#resenas', r.activa && r.titulo]].filter(s => s[1]);
  const numero = String(a.whatsapp || '').replace(/\D/g, '');
  const contacto = numero ? `<a href="https://wa.me/${numero}?text=${encodeURIComponent(`${tr('Hola, te escribo desde')} ${a.nombre}.`)}" target="_blank" rel="noopener" aria-label="${tr('Contacto por WhatsApp')}">${tr('Contacto')}</a>` : `<a href="/#contacto">${tr('Contacto')}</a>`;
  const ir = (x, dentro) => `<a href="/tema?t=${encodeURIComponent(x.direccion)}" ${x.direccion === actual ? 'aria-current="page"' : ''}>${dentro}</a>`;
  for (const [k, v] of Object.entries(a.colores || {})) if (/^#[0-9a-f]{6}$/i.test(v)) document.documentElement.style.setProperty('--' + k, v);
  $('#barra').innerHTML = `<div class="fila">
    <a class="logo" href="/" aria-label="${esc(a.nombre)}, ${tr('inicio')}"><img src="${enlace(a.logo)}" alt=""><span>${esc(a.nombre)}</span></a>
    <details class="menu"><summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span class="solo-pc">${tr('Temas')}</span><span class="solo-movil">${tr('Menú')}</span></summary>
      <nav class="desplegable" aria-label="${tr('Menú')}"><ul>${temas.map(x => `<li>${ir(x, `<img src="${enlace(x.imagen)}" alt=""><span>${esc(x.titulo)}</span>`)}</li>`).join('')}<li class="solo-movil"><a href="/">${tr('Inicio')}</a></li>${secciones.filter(([url]) => url.startsWith('/#') && url !== '/#temas').map(([url, titulo]) => `<li class="solo-movil"><a href="${url}">${esc(titulo)}</a></li>`).join('')}<li class="solo-movil">${contacto}</li></ul></nav></details>
    <nav class="enlaces" aria-label="${tr('Principal')}"><a href="/">${tr('Inicio')}</a>${contacto}</nav>
    ${idiomas.length > 1 ? selectorIdioma(idiomas) : ''}
    ${conMusica ? `<button class="sonido" type="button" aria-pressed="false" aria-label="${tr('Música')}"><i></i><i></i><i></i><i></i></button>` : ''}
    ${conTienda ? `<a class="boton" href="/#tienda">${tr('Tienda')}</a>` : ''}
    ${nuevos.length ? `<details class="novedades"><summary aria-label="${tr('Novedades')}">${ICONOS.novedades}<span>${tr('Novedades')}</span></summary>
      <nav class="desplegable" aria-label="${tr('Novedades')}"><ul>${nuevos.map(e => `<li><a href="${enlace(e.url)}"><img src="${enlace(e.imagen)}" alt=""><span><b>${esc(e.titulo)}</b><small>${esc(e.lugar)}</small></span></a></li>`).join('')}</ul></nav></details>` : ''}</div>
    <nav class="categorias" aria-label="${tr('Secciones de la página')}">${secciones.map(([url, titulo, activa]) => `<a href="${url}" ${activa ? 'aria-current="true"' : ''}>${esc(titulo)}</a>`).join('')}</nav>`;
  const menu = $('.menu');
  if (idiomas.length > 1) {
    const selector = $('.idioma');
    selector.querySelectorAll('button').forEach(b => { b.onclick = () => { if (b.lang === idioma) selector.open = false; else cambiarIdioma(b.lang); }; });
    document.addEventListener('click', e => { if (!selector.contains(e.target)) selector.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && selector.open) { selector.open = false; $('summary', selector).focus(); } });
  }
  if (nuevos.length) {
    const caja = $('.novedades');
    document.addEventListener('click', e => { if (!caja.contains(e.target) || e.target.closest('.desplegable a')) caja.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && caja.open) { caja.open = false; $('summary', caja).focus(); } });
  }
  const marcada = $('.categorias [aria-current]');
  if (marcada) marcada.parentNode.scrollLeft = marcada.offsetLeft - (marcada.parentNode.clientWidth - marcada.offsetWidth) / 2;
  document.addEventListener('click', e => { if (!menu.contains(e.target) || e.target.closest('.desplegable a')) menu.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
  $('#pie').innerHTML = `<p>${esc(a.nombre)} · ${esc(a.subtitulo)}</p><nav aria-label="${tr('Redes')}">${a.instagram ? `<a href="${enlace(a.instagram)}">${ICONOS.instagram}Instagram</a>` : ''}${a.youtube ? `<a href="${enlace(a.youtube)}">${ICONOS.youtube}YouTube</a>` : ''}</nav>`;

  if (conMusica) {
    const boton = $('.sonido');
    Sonido.volumen(a.musica.volumen ?? 50);
    boton.onclick = Sonido.alternar;
    boton.title = tr('Encender la música');
    document.addEventListener('sonido', e => { boton.setAttribute('aria-pressed', e.detail); boton.title = tr(e.detail ? 'Apagar la música' : 'Encender la música'); });
    Sonido.retomar();
    // Cada acceso del menú tiene su propia nota
    document.querySelectorAll('.categorias a, .desplegable a, .enlaces a, .fila .boton').forEach((x, n) => x.addEventListener('pointerenter', () => Sonido.tocar(n)));
    menu.addEventListener('toggle', () => { if (menu.open) [0, 2, 4].forEach((n, k) => setTimeout(Sonido.tocar, k * 110, n)); });
  }
}

function inicio(a, i, t, g, r) {
  const redes = ['youtube', 'instagram'].filter(r => a[r]).map(r => `<a href="${enlace(a[r])}" aria-label="${r === 'youtube' ? 'YouTube' : 'Instagram'}">${ICONOS[r]}</a>`).join('');
  const laminas = lista(i.carrusel), temas = lista(t.temas);
  $('#contenido').innerHTML = `
  <section class="portada"><div class="escena">
    <div class="cielo" ${fondo(i.portada.imagen)}></div><canvas class="estrellas" aria-hidden="true"></canvas>
    <div class="brillo"></div><div class="nube lejos"></div><div class="nube cerca"></div>
    <p class="marca">${esc(a.nombre)}<span>${esc(a.subtitulo)}</span></p>
    <div class="centro"><h1>${esc(i.portada.titulo)}</h1>${g.activa ? `<a class="boton" href="#tienda">${esc(i.portada.boton)}</a>` : ''}</div>
  </div>
  <nav class="flotantes" aria-label="${tr('Explorar los sueños')}">${temas.map(x => `<a href="/tema?t=${encodeURIComponent(x.direccion)}"><img src="${enlace(x.imagen)}" alt=""><span>${esc(x.titulo)}</span></a>`).join('')}</nav>
  <button class="pausa" type="button">${tr('Pausar movimiento')}</button></section>
  ${laminas.length ? `<section class="carrusel" id="mundo-onirico" aria-label="${tr('Presentación')}">
    <div class="pista" tabindex="0">${laminas.map(l => `<article class="lamina"><img src="${enlace(l.imagen)}" alt=""><div><h2>${esc(l.titulo)}</h2>${parrafos(l.texto)}</div></article>`).join('')}</div>
    <div class="mandos"><p class="solo-movil">${tr('Desliza para ver más')}</p><button type="button" aria-label="${tr('Anterior')}">←</button><span aria-live="polite">1 / ${laminas.length}</span><button type="button" aria-label="${tr('Siguiente')}">→</button></div>
  </section>` : ''}
  <section class="temas" id="temas"><h2>${esc(i.titulo_temas)}</h2><div class="rejilla">
    ${temas.map(x => `<a class="tarjeta" href="/tema?t=${encodeURIComponent(x.direccion)}"><div class="foto"><img src="${enlace(x.imagen)}" alt=""></div><div><h3>${esc(x.titulo)}</h3><p>${esc(x.descripcion)}</p></div></a>`).join('')}
  </div></section>
  ${g.activa ? tienda(a, g) : ''}
  <section class="valor" id="valor" ${fondo(i.valor.imagen)}><h2>${esc(i.valor.titulo)}</h2><ul>${lista(i.valor.frases).map(f => `<li>${esc(f)}</li>`).join('')}</ul></section>
  <section class="creadora" id="contacto"><img src="${enlace(i.creadora.imagen)}" alt="${esc(i.creadora.nombre)}"><div><h2>${esc(i.creadora.titulo)}</h2><h3>${esc(i.creadora.nombre)}</h3>${parrafos(i.creadora.texto)}<div class="redes">${redes}</div></div></section>
  ${r.activa ? resenas(r) : ''}`;
  if (laminas.length) carrusel(laminas.length);
  portada();
  seguirSecciones();
  if (i.entrada?.activa && !location.hash) entrada(a, i.entrada);
}

// Marca en la barra la sección que se está viendo
function seguirSecciones() {
  const barra = $('.categorias'), enlaces = [...barra.children], visibles = new Set();
  const ojo = new IntersectionObserver(cambios => {
    cambios.forEach(c => c.isIntersecting ? visibles.add(c.target.id) : visibles.delete(c.target.id));
    enlaces.forEach(x => {
      if (!visibles.has(x.hash.slice(1))) x.removeAttribute('aria-current');
      else if (!x.hasAttribute('aria-current')) { x.setAttribute('aria-current', 'true'); barra.scrollTo({ left: x.offsetLeft - (barra.clientWidth - x.offsetWidth) / 2, behavior: quieto() ? 'auto' : 'smooth' }); }
    });
  }, { rootMargin: '-35% 0px -64% 0px' });
  enlaces.forEach(x => { const s = document.getElementById(x.hash.slice(1)); if (s) ojo.observe(s); });
}

// ---------- Portada en movimiento ----------
function portada() {
  const escena = $('.escena'), lienzo = $('.estrellas'), c = lienzo.getContext('2d'), pausa = $('.pausa');
  const estrellas = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random() ** 1.3, r: .5 + Math.random() * 1.3, v: .4 + Math.random() * 1.2, f: Math.random() * 6.3 }));
  let visible = true, cuadro = 0, fugaz = 4;
  function pintar(ms) {
    cuadro = 0;
    const s = ms / 1000, w = lienzo.width, h = lienzo.height, k = devicePixelRatio || 1;
    c.clearRect(0, 0, w, h); c.fillStyle = '#fff';
    for (const e of estrellas) { c.globalAlpha = (.25 + .75 * Math.sin(s * e.v + e.f) ** 2) * (1 - e.y * .8); c.beginPath(); c.arc(e.x * w, e.y * h, e.r * k, 0, 6.3); c.fill(); }
    // Estrella fugaz cada tanto
    const p = (s - fugaz) / 1.3;
    if (p > 1) { fugaz = s + 7 + Math.random() * 9; estrellas.x0 = .15 + Math.random() * .5; }
    else if (p > 0) {
      const x = ((estrellas.x0 ?? .2) + p * .25) * w, y = (.08 + p * .3) * h, g = c.createLinearGradient(x, y, x - .09 * w, y - .11 * h);
      g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); c.globalAlpha = Math.sin(p * Math.PI); c.strokeStyle = g; c.lineWidth = 1.6 * k;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - .09 * w, y - .11 * h); c.stroke();
    }
    seguir();
  }
  function seguir() { if (!cuadro && visible && !quieto()) cuadro = requestAnimationFrame(pintar); }
  new ResizeObserver(() => { const k = devicePixelRatio || 1; lienzo.width = lienzo.clientWidth * k; lienzo.height = lienzo.clientHeight * k; requestAnimationFrame(pintar); }).observe(lienzo);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; $('.portada').classList.toggle('fuera', !visible); seguir(); }).observe(escena);
  // Las capas siguen suavemente al puntero
  $('.portada').addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || quieto()) return;
    escena.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3)); escena.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
  });
  document.querySelectorAll('.flotantes a').forEach((x, n) => ['pointerenter', 'focus'].forEach(ev => x.addEventListener(ev, () => Sonido.tocar(n))));
  pausa.hidden = sinMovimiento.matches;
  pausa.onclick = () => { const q = document.documentElement.classList.toggle('quieto'); pausa.textContent = tr(q ? 'Reanudar movimiento' : 'Pausar movimiento'); seguir(); };
}

// ---------- Entrada entre nubes: da la bienvenida y pide el clic que el navegador exige para poder sonar ----------
function entrada(a, n) {
  try { if (sessionStorage.getItem('entro')) return; } catch { /* sin almacenamiento */ }
  const conMusica = a.musica?.activa, d = document.createElement('dialog');
  d.className = 'entrada';
  d.setAttribute('aria-labelledby', 'entrada-titulo');
  d.innerHTML = `<div class="nube lejos"></div><div class="nube cerca"></div><div class="nube alta"></div>
    <div class="saludo"><p>${esc(a.nombre)}</p><h2 id="entrada-titulo">${esc(n.titulo)}</h2>
    <button class="boton" type="button" data-musica="1">${esc(n.boton)}</button>${conMusica ? `<button class="discreto" type="button">${tr('Entrar sin música')}</button>` : ''}</div>${disponibles.length > 1 ? selectorIdioma(disponibles) : ''}`;
  document.body.append(d);
  let saliendo = false;
  const salir = () => {
    if (saliendo) return;
    saliendo = true;
    try { sessionStorage.setItem('entro', '1'); } catch { /* sin almacenamiento */ }
    d.classList.add('abriendo');
    setTimeout(() => { d.close(); d.remove(); }, quieto() ? 0 : 2200);
  };
  d.addEventListener('cancel', e => { e.preventDefault(); const s = $('.idioma[open]', d); if (s) s.open = false; else salir(); });
  d.addEventListener('click', e => { const s = $('.idioma[open]', d); if (s && !s.contains(e.target)) s.open = false; const b = e.target.closest('button'); if (!b) return; if (b.closest('.idioma')) { if (b.lang === idioma) $('.idioma', d).open = false; else cambiarIdioma(b.lang); return; } if (conMusica && b.dataset.musica) Sonido.encender(); salir(); });
  d.showModal();
}

function carrusel(total) {
  const pista = $('.pista'), [antes, despues] = document.querySelectorAll('.mandos button'), cuenta = $('.mandos span'), [una, otra] = pista.children;
  const paso = () => otra ? otra.offsetLeft - una.offsetLeft : pista.clientWidth;
  const actual = () => Math.round(pista.scrollLeft / paso());
  const ir = n => pista.scrollTo({ left: ((n + total) % total) * paso(), behavior: quieto() ? 'auto' : 'smooth' });
  antes.onclick = () => ir(actual() - 1);
  despues.onclick = () => ir(actual() + 1);
  pista.addEventListener('scroll', () => { const n = `${actual() + 1} / ${total}`; if (cuenta.textContent !== n) cuenta.textContent = n; }, { passive: true });
}

// ---------- Tienda: sin pago en la web, cada producto abre WhatsApp con el pedido escrito ----------
function tienda(a, g) {
  const numero = String(a.whatsapp || '').replace(/\D/g, ''), avisos = [];
  if (g.datos_de_ejemplo) avisos.push(tr('Los productos son de ejemplo.'));
  if (!numero) avisos.push(tr('Falta agregar el número de WhatsApp en el panel.'));
  const pedido = p => `https://wa.me/${numero}?text=${encodeURIComponent(idioma === 'en' ? `Hi, I saw "${p.nombre}" on ${a.nombre} and I would like to order it.\n\nIs it available?` : idioma === 'pt' ? `Olá, vi "${p.nombre}" no site ${a.nombre} e gostaria de pedir.\n\nEstá disponível?` : `Hola, vi "${p.nombre}" en ${a.nombre} y me gustaría pedirlo.\n\n¿Está disponible?`)}`;
  const ficha = (p, c) => `<li class="producto"><div class="muestra">${p.imagen ? `<img src="${enlace(p.imagen)}" alt="">` : DIBUJOS[c.dibujo] || DIBUJOS.frasco}</div>
    <h4>${esc(p.nombre)}</h4><p>${esc(p.descripcion)}</p>${p.precio ? `<p class="precio">${esc(precio(p.precio))}</p>` : ''}
    ${!p.disponible ? `<p class="agotado">${tr('Agotado por ahora')}</p>` : numero ? `<a class="boton" href="${esc(pedido(p))}" target="_blank" rel="noopener" aria-label="${tr('Pedir por WhatsApp')}: ${esc(p.nombre)}">${tr('Pedir por WhatsApp')}</a>` : ''}</li>`;
  return `<section class="tienda" id="tienda"><h2>${esc(g.titulo)}</h2><div class="intro">${parrafos(g.texto)}</div>
  ${avisos.length ? `<p class="aviso">${tr('Prototipo:')} ${avisos.join(' ')}</p>` : ''}
  <div class="estantes">${lista(g.categorias).filter(c => lista(c.productos).length).map(c => `<div class="estante"><h3>${esc(c.nombre)}</h3>${parrafos(c.descripcion)}<ul>${c.productos.map(p => ficha(p, c)).join('')}</ul></div>`).join('')}</div></section>`;
}

// ---------- Reseñas: Pía copia en el panel las que quiere mostrar. Con el enlace de su Perfil de Empresa, el botón lleva a Google ----------
const LOGO_GOOGLE = '<svg class="logo-google" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
function resenas(r) {
  const google = /^https:\/\//i.test(r.enlace_google || '');
  const estrellas = n => { const k = Math.min(5, Math.max(0, Math.round(Number(n) || 0))); return k ? `<p class="estrellas-resena" role="img" aria-label="${k} ${tr('de 5 estrellas')}">${'★'.repeat(k)}<span>${'★'.repeat(5 - k)}</span></p>` : ''; };
  const todas = lista(r.resenas).filter(x => x.texto && x.publicada !== false);
  return `<section class="resenas" id="resenas"><h2>${esc(r.titulo)}</h2>${parrafos(r.texto)}
    ${todas.length ? `<ul>${todas.map(x => `<li>${estrellas(x.estrellas)}<blockquote>${parrafos(x.texto)}</blockquote><p class="autor">${esc(x.nombre)}${x.de_google ? `<span>${LOGO_GOOGLE}${tr('Reseña de Google')}</span>` : ''}</p></li>`).join('')}</ul>` : `<p class="sin-resenas">${tr('Todavía no hay reseñas. ¡La tuya puede ser la primera!')}</p>`}
    ${/^https:\/\//i.test(r.enlace_perfil || '') && todas.some(x => x.de_google) ? `<p class="ver-google"><a href="${enlace(r.enlace_perfil)}" target="_blank" rel="noopener">${tr('Ver todas las reseñas en Google')}</a></p>` : ''}
    <p class="acciones">${google ? `<a class="boton con-google" href="${enlace(r.enlace_google)}" target="_blank" rel="noopener">${LOGO_GOOGLE}${tr('Dejar mi reseña en Google')}</a>` : ''}</p></section>`;
}

// ---------- Fichas de plantas ----------
const FILAS = [['biotipo', 'Biotipo'], ['origen', 'Origen'], ['otros_nombres', 'Otros nombres'], ['otros_datos', 'Otros datos'], ['parte_empleada', 'Parte empleada'], ['polaridad', 'Polaridad'], ['propiedades', 'Propiedades'], ['formatos', 'Formatos'], ['uso_onirico', 'Uso onírico'], ['precauciones', 'Precauciones']];
const HOJA = '<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M60 140V52M60 52c-18-10-18-30 0-42 18 12 18 32 0 42zM60 86c-10-20-26-24-42-20 4 18 20 28 42 20zM60 86c10-20 26-24 42-20-4 18-20 28-42 20zM60 118c-8-14-20-18-32-16 4 14 16 22 32 16zM60 118c8-14 20-18 32-16-4 14-16 22-32 16z"/></svg>';
const fotoPlanta = p => { const f = lista(p.fotos).filter(Boolean); return f.length ? `<img src="${enlace(f[0])}" alt="">` : `<div class="muestra">${HOJA}</div>`; };
function rejillaPlantas(plantas, base) {
  return `<section class="temas" aria-label="${tr('Fichas de plantas')}"><div class="rejilla">${plantas.map(p => `<a class="tarjeta" href="${base}&p=${p.ruta}"><div class="foto">${fotoPlanta(p)}</div><div><h3>${esc(p.nombre)}</h3><p><i>${esc(p.nombre_cientifico)}</i></p>${p.en_preparacion ? `<p class="pronto">${tr('En preparación')}</p>` : ''}</div></a>`).join('')}</div></section>`;
}
function fichaPlanta(p, nota) {
  const lineas = t => String(t ?? '').split('\n').map(x => x.trim()).filter(Boolean);
  const valor = t => { const l = lineas(t); return l.length > 1 ? `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : esc(l[0]); };
  const fotos = lista(p.fotos).filter(Boolean), extra = fotos.slice(1);
  const ampliar = n => `<button type="button" data-foto="${n}" aria-label="${tr('Ver foto en grande')} ${n + 1}"><img src="${enlace(fotos[n])}" alt=""></button>`;
  return `<article class="ficha"><div class="fotos">${fotos.length ? ampliar(0) : fotoPlanta(p)}${extra.length ? `<div class="mas">${extra.map((f, n) => ampliar(n + 1)).join('')}</div>` : ''}</div>
    <div><h1>${esc(p.nombre)}</h1><p class="cientifico">${esc(p.nombre_cientifico)}</p>${p.en_preparacion ? `<p class="aviso">${tr('Esta ficha está en preparación.')}</p>` : ''}
    <dl>${FILAS.filter(([k]) => lineas(p[k]).length).map(([k, t]) => `<div class="${k}"><dt>${tr(t)}</dt><dd>${valor(p[k])}</dd></div>`).join('')}</dl>${nota ? `<p class="nota">${esc(nota)}</p>` : ''}</div></article>`;
}

// Visor: al tocar una foto de la ficha se abre en grande, con flechas para pasar a las demás
function visor(caja, fotos, nombre) {
  const d = document.createElement('dialog');
  let n = 0;
  d.className = 'visor';
  d.setAttribute('aria-label', nombre);
  d.innerHTML = `<img alt=""><button class="cerrar" type="button" aria-label="${tr('Cerrar')}">✕</button>${fotos.length > 1 ? `<div><button type="button" data-paso="-1" aria-label="${tr('Foto anterior')}">←</button><span aria-live="polite"></span><button type="button" data-paso="1" aria-label="${tr('Foto siguiente')}">→</button></div>` : ''}`;
  document.body.append(d);
  const ver = k => { n = (k + fotos.length) % fotos.length; const i = $('img', d); i.src = enlace(fotos[n]); i.alt = `${nombre} ${n + 1}`; if (fotos.length > 1) $('span', d).textContent = `${n + 1} / ${fotos.length}`; };
  caja.querySelectorAll('[data-foto]').forEach(b => { b.onclick = () => { ver(+b.dataset.foto); d.showModal(); }; });
  d.onclick = e => { const b = e.target.closest('[data-paso]'); if (b) ver(n + +b.dataset.paso); else if (e.target.tagName !== 'IMG' && e.target.tagName !== 'SPAN') d.close(); };
  d.onkeydown = e => { if (fotos.length > 1 && /^Arrow(Left|Right)$/.test(e.key)) ver(n + (e.key === 'ArrowRight' ? 1 : -1)); };
  let x0 = null;
  d.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  d.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (fotos.length > 1 && Math.abs(dx) > 50) ver(n + (dx < 0 ? 1 : -1)); });
}

// ---------- Páginas de temas y escritos ----------
function limpio(html) {
  const d = new DOMParser().parseFromString(String(html ?? ''), 'text/html');
  d.querySelectorAll('script,style,iframe,object,embed,form,link,meta,base,svg').forEach(n => n.remove());
  d.querySelectorAll('*').forEach(n => [...n.attributes].forEach(x => { if (/^on|^style$/i.test(x.name) || (/^(href|src)$/i.test(x.name) && !/^(https?:|mailto:|\/|#)/i.test(x.value.trim()))) n.removeAttribute(x.name); }));
  return d.body.innerHTML;
}
// ---------- Datos para los buscadores: dirección oficial, descripción y ocultar las páginas que aún no tienen contenido ----------
const cabeza = (etiqueta, datos) => document.head.append(Object.assign(document.createElement(etiqueta), datos));
function paraBuscadores(ruta, descripcion) {
  if (!ruta) return cabeza('meta', { name: 'robots', content: 'noindex' });
  cabeza('link', { rel: 'canonical', href: `https://www.bitacoraonirica.com${ruta}` });
  const d = String(descripcion || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (d) $('meta[name=description]').content = d.length > 155 ? `${d.slice(0, 154).replace(/\s\S*$/, '')}…` : d;
}

// Temas ordenados en divisiones: cada uno tiene su propio archivo en /contenido y su propia sección en el panel
const CON_DIVISIONES = ['mis-suenos', 'suenos-ajenos'];
function rejillaDivisiones(divisiones, raiz) {
  return `<section class="temas" aria-label="${tr('Divisiones de sueños')}"><div class="rejilla">${divisiones.map(k => `<a class="tarjeta" href="${raiz}&d=${k.ruta}"><div class="foto">${k.imagen ? `<img src="${enlace(k.imagen)}" alt="" loading="lazy">` : ''}${nuevo(lista(k.suenos).some(esNuevo))}</div><div><h3${/\S{14}/.test(k.nombre || k.titulo) ? ' class="larga"' : ''}>${esc(k.nombre || k.titulo)}</h3><p>${esc(k.descripcion)}</p></div></a>`).join('')}</div></section>`;
}

function tema(a, t, f, s) {
  const q = new URLSearchParams(location.search), x = lista(t.temas).find(k => k.direccion === q.get('t')), caja = $('#contenido');
  if (!x) { paraBuscadores(); caja.innerHTML = `<div class="lectura"><h1>${tr('No encontramos esta página')}</h1><p><a href="/#temas">${tr('Ver todos los temas')}</a></p></div>`; return; }
  const raiz = `/tema?t=${encodeURIComponent(x.direccion)}`, suenos = s[x.direccion] || {};
  const divisiones = lista(suenos.divisiones).filter(k => k.publicada !== false && k.titulo), division = q.has('d') && divisiones.find(k => k.ruta === q.get('d'));
  const escritos = lista(division ? division.suenos : x.escritos).filter(e => e.publicado), base = division ? `${raiz}&d=${division.ruta}` : raiz;
  const e = q.has('e') && escritos.find(k => k.ruta === q.get('e'));
  const plantas = x.fichas_de_plantas ? lista(f.plantas).filter(p => p.publicado) : [], planta = q.has('p') && plantas.find(p => p.ruta === q.get('p'));
  const hoja = e ? e.titulo : planta ? planta.nombre : division ? division.titulo : '';
  document.title = `${hoja || x.titulo} · ${a.nombre}`;
  const perdida = (q.has('e') && !e) || (q.has('p') && !planta) || (q.has('d') && !division);
  if (perdida || (!escritos.length && !plantas.length && (division || !divisiones.length))) paraBuscadores();
  else if (e) paraBuscadores(`${base}&e=${e.ruta}`, e.texto);
  else if (planta) paraBuscadores(`${base}&p=${planta.ruta}`, `${planta.nombre}${planta.nombre_cientifico ? ` (${planta.nombre_cientifico})` : ''}: ${tr('origen, usos tradicionales y precauciones de esta planta relacionada con los sueños.')}`);
  else paraBuscadores(base, division ? `${division.titulo}: ${division.descripcion}` : suenos.texto || x.descripcion);
  const dia = f => f ? `<p>${fechaLarga(String(f).slice(0, 10))} ${idioma === 'en' ? '' : 'de '}${String(f).slice(0, 4)}</p>` : '';
  const migas = `<nav class="migas" aria-label="${tr('Estás en')}"><ol><li><a href="/">${tr('Inicio')}</a></li><li><a href="/#temas">${tr('Temas')}</a></li>${hoja ? `<li><a href="${raiz}">${esc(x.titulo)}</a></li>` : ''}${e && division ? `<li><a href="${base}">${esc(division.titulo)}</a></li>` : ''}<li aria-current="page">${esc(hoja || x.titulo)}</li></ol></nav>`;
  if (e) {
    caja.innerHTML = `${migas}<article class="lectura"><h1>${esc(e.titulo)}</h1>${dia(e.fecha)}${e.imagen ? `<img src="${enlace(e.imagen)}" alt="">` : ''}<div class="indice" hidden></div><div class="cuerpo">${limpio(e.texto)}</div></article>`;
    // Índice automático cuando el escrito tiene varios subtítulos
    const partes = [...caja.querySelectorAll('.cuerpo h2')];
    if (partes.length > 2) {
      partes.forEach((h, n) => { h.id = `parte-${n + 1}`; });
      const indice = $('.indice', caja);
      indice.innerHTML = `<b>${tr('En este escrito')}</b><ol>${partes.map(h => `<li><a href="#${h.id}">${esc(h.textContent)}</a></li>`).join('')}</ol>`;
      indice.hidden = false;
    }
    return;
  }
  if (planta) { caja.innerHTML = `${migas}${fichaPlanta(planta, f.nota)}<div class="lectura volver"><p><a href="${base}">${tr('← Ver todas las plantas')}</a></p></div>`; visor(caja, lista(planta.fotos).filter(Boolean), planta.nombre); return; }
  const portada = division || { titulo: x.titulo, imagen: x.imagen, descripcion: suenos.texto || x.descripcion }, conRejilla = plantas.length || (divisiones.length && !division);
  escritos.sort((m, n) => String(n.fecha || '').localeCompare(String(m.fecha || '')));
  caja.innerHTML = `${migas}<section class="cabecera"><img src="${enlace(portada.imagen || x.imagen)}" alt=""><div><h1>${esc(portada.titulo)}</h1><p>${esc(portada.descripcion)}</p></div></section>
  ${plantas.length ? rejillaPlantas(plantas, base) : ''}${divisiones.length && !division ? rejillaDivisiones(divisiones, raiz) : ''}<div class="lectura ${conRejilla ? 'volver' : ''}">${escritos.length ? `<ul class="lista">${escritos.map(k => `<li><a href="${base}&e=${k.ruta}"><h2>${esc(k.titulo)}${nuevo(esNuevo(k))}</h2>${dia(k.fecha)}</a></li>`).join('')}</ul>` : conRejilla ? '' : `<h2>${tr('Próximamente')}</h2><p>${tr(division ? 'Muy pronto habrá sueños en esta división.' : 'Muy pronto habrá escritos sobre este tema.')}</p>`}<p>${division ? `<a href="${raiz}">${tr('← Ver todas las divisiones')}</a>` : `<a href="/#temas">${tr('← Ver todos los temas')}</a>`}</p></div>`;
}

// ---------- Chat de preguntas frecuentes: las respuestas se escriben en el panel, no usa inteligencia artificial ----------
function chat(a, c) {
  const preguntas = lista(c.preguntas).filter(p => p.pregunta && p.respuesta);
  if (!c.activo || !preguntas.length) return;
  const numero = String(a.whatsapp || '').replace(/\D/g, ''), caja = document.createElement('aside');
  caja.className = 'chat';
  caja.setAttribute('aria-label', tr('Preguntas frecuentes'));
  caja.innerHTML = `<section class="chat-panel" id="chat-panel" role="dialog" aria-label="${esc(c.titulo)}" hidden>
      <header><i class="nube" aria-hidden="true"></i><span class="luna" aria-hidden="true"></span><h2>${esc(c.titulo)}</h2><button type="button" aria-label="${tr('Cerrar')}">✕</button></header>
      <div class="chat-hilo" role="log" tabindex="0"><div class="chat-globo">${parrafos(c.saludo)}</div></div>
      <div class="chat-preguntas" role="group" aria-label="${tr('Elige una pregunta')}">${preguntas.map((p, n) => `<button type="button" data-n="${n}">${esc(p.pregunta)}</button>`).join('')}</div>
      <button class="chat-otra" type="button" hidden>${tr('Hacer otra pregunta')}</button>
      <footer>${numero ? `<a class="boton" target="_blank" rel="noopener">${ICONOS.whatsapp}${esc(c.boton_whatsapp || tr('Hablar por WhatsApp'))}</a>` : ''}${c.aviso ? `<p>${esc(c.aviso)}</p>` : ''}</footer></section>
    <button class="chat-abrir" type="button" aria-expanded="false" aria-controls="chat-panel" aria-label="${esc(c.titulo)}"><span class="luna" aria-hidden="true"></span><span>${esc(c.titulo)}</span></button>`;
  document.body.append(caja);
  const panel = $('.chat-panel', caja), abrir = $('.chat-abrir', caja), hilo = $('.chat-hilo', caja), wa = $('footer a', caja);
  const escribir = duda => { if (wa) wa.href = `https://wa.me/${numero}?text=${encodeURIComponent(`${tr('Hola, te escribo desde')} ${a.nombre}. ${duda ? `${tr('Tengo una consulta sobre:')} ${duda}` : tr('Tengo una consulta.')}`)}`; };
  const mostrar = si => { panel.hidden = !si; caja.classList.toggle('abierto', si); abrir.setAttribute('aria-expanded', si); (si ? $('header button', caja) : abrir).focus(); };
  escribir();
  abrir.onclick = () => mostrar(panel.hidden);
  $('header button', caja).onclick = () => mostrar(false);
  caja.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) mostrar(false); });
  hilo.addEventListener('click', e => { if (e.target.closest('a')) mostrar(false); });
  // Al responder se guardan las preguntas, para que la respuesta se lea completa
  const opciones = $('.chat-preguntas', caja), otra = $('.chat-otra', caja);
  otra.onclick = () => { otra.hidden = true; opciones.hidden = false; hilo.scrollTop = hilo.scrollHeight; $('button', opciones).focus(); };
  opciones.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const p = preguntas[b.dataset.n];
    hilo.insertAdjacentHTML('beforeend', `<div class="chat-globo mio"><p>${esc(p.pregunta)}</p></div><div class="chat-globo">${parrafos(p.respuesta)}${p.enlace && p.texto_enlace ? `<p><a href="${enlace(p.enlace)}">${esc(p.texto_enlace)} →</a></p>` : ''}${lista(p.fuentes).some(f => f.texto && f.enlace) ? `<p class="fuentes"><b>${tr('Fuentes:')}</b>${lista(p.fuentes).filter(f => f.texto && f.enlace).map(f => `<a href="${enlace(f.enlace)}" target="_blank" rel="noopener">${esc(f.texto)}</a>`).join('')}</p>` : ''}</div>`);
    opciones.hidden = true; otra.hidden = false; hilo.focus({ preventScroll: true });
    const mio = hilo.lastElementChild.previousElementSibling;
    hilo.scrollTo({ top: mio.offsetTop - 12, behavior: quieto() ? 'auto' : 'smooth' });
    escribir(p.pregunta);
  };
}

(async () => {
  try {
    const datos = Promise.all(['ajustes', 'inicio', 'temas', 'tienda', 'plantas'].map(cargar));
    const [en, pt, r0, ...s0] = await Promise.all(['ingles', 'portugues', 'resenas', ...CON_DIVISIONES].map(n => cargar(n).catch(() => ({})))), crudos = await datos;
    // Las direcciones se arman siempre con el título en español, para que un enlace sirva en todos los idiomas
    lista(crudos[2].temas).forEach(x => lista(x.escritos).forEach(e => { e.ruta = slug(e.titulo); }));
    s0.forEach(s => lista(s.divisiones).forEach(k => { k.ruta = slug(k.titulo); lista(k.suenos).forEach(e => { e.ruta = slug(e.titulo); }); }));
    lista(crudos[4].plantas).forEach(p => { p.ruta = slug(p.nombre); });
    const traducciones = { en, pt }, idiomas = ['es', ...Object.keys(traducciones).filter(k => traducciones[k].activo)], elegido = idiomaElegido();
    disponibles = idiomas;
    if (elegido !== 'es' && idiomas.includes(elegido)) {
      idioma = elegido;
      dic = new Map(Object.entries(INTERFAZ[idioma]));
      lista(traducciones[idioma].textos).forEach(x => { if (x.es && x[idioma]) dic.set(clave(x.es), x[idioma]); });
      document.documentElement.lang = idioma === 'pt' ? 'pt-BR' : idioma;
      document.title = `${crudos[0].nombre} · ${tr(crudos[1].portada.titulo)}`;
      $('.saltar').textContent = tr('Saltar al contenido');
    }
    const [a, i, t, g, f] = crudos.map(traducir), r = traducir(r0);
    const s = Object.fromEntries(CON_DIVISIONES.map((n, k) => [n, traducir(s0[k])]));
    marco(a, i, lista(t.temas), g, r, idiomas, novedades(lista(t.temas), s));
    if (document.body.dataset.pagina === 'tema') tema(a, t, f, s); else inicio(a, i, t, g, r);
    cargar('chat').then(c => chat(a, traducir(c))).catch(() => {}); // si falta el archivo, la página sigue igual
    if (location.hash.length > 1) {
      await Promise.allSettled([...document.images].map(f => f.decode()));
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  } catch (error) {
    console.error(error);
    $('#contenido').innerHTML = `<div class="lectura"><h1>${tr('No pudimos cargar la página')}</h1><p>${tr('Vuelve a intentarlo en un momento.')}</p></div>`;
  }
})();
