// Diagnóstico de una tienda (no sube nada): node scripts/diag-tienda.mjs <origin> <listing-path>
// Muestra qué responde el listado y las primeras páginas de artículo (código HTTP, tamaño, título).
const [origin, listing] = process.argv.slice(2);
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'es-AR,es;q=0.9' };
async function show(u) {
  try {
    const r = await fetch(u, { headers: H, redirect: 'manual', signal: AbortSignal.timeout(20000) });
    const t = await r.text();
    const title = (t.match(/<title[^>]*>([^<]*)/i) || [])[1] || '';
    console.log(r.status, t.length, u, '->', r.headers.get('location') || '', '|', title.trim().slice(0, 80), '| server:', r.headers.get('server'), '| cf:', r.headers.get('cf-ray') ? 'si' : 'no');
    if (r.status >= 400) console.log('   cuerpo:', t.replace(/\s+/g, ' ').slice(0, 300));
    return t;
  } catch (e) { console.log('ERR', u, String(e)); return ''; }
}
const html = await show(origin + listing.replace('{p}', '1'));
const links = [...new Set([...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]).filter(h => /\/(producto|product|shop|productos)\//.test(h) && !/#/.test(h)))].slice(0, 6);
console.log('links de artículo en el listado:', links.length);
for (const l of links) await show(l.startsWith('http') ? l : origin + l);
