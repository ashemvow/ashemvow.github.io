// Gera as páginas de Novidades (uma por atualização) e o sitemap.xml a partir de content.js e do mangá.
// Uso: node ferramentas/gerar-paginas.js   (a GitHub Action roda sozinha a cada mudança em content.js)
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAIZ = path.join(__dirname, "..");
const SITE_URL = "https://ashemvow.com.br";
const ADS = "ca-pub-4655197030235579";

const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(RAIZ, "content.js"), "utf8"), ctx);
const S = ctx.window.SITE;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const slug = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const iso = d => { const [dd, mm, aa] = d.split("/"); return `${aa}-${mm}-${dd}`; };

// agrupa as novidades por data: cada atualização vira uma página
const grupos = [];
for (const n of S.novidades) {
  let g = grupos.find(x => x.data === n.data);
  if (!g) grupos.push(g = { data: n.data, itens: [] });
  g.itens.push(n);
}
grupos.forEach(g => {
  const principal = g.itens.find(i => /^Vers[aã]o \d+/i.test(i.titulo)) || g.itens[0];
  g.titulo = principal.titulo;
  g.arquivo = `${iso(g.data)}-${slug(principal.titulo)}.html`;
  g.resumo = (principal.texto || "").slice(0, 155).replace(/\s+\S*$/, "") + "…";
});

const CSS = `:root{--ash:#0c0a09;--iron:#1a1615;--blood:#9b1c1f;--blood2:#c22a2d;--bone:#d8cdbb;--gold:#c79a4f;--muted:#9a8f82}
*{box-sizing:border-box}html,body{margin:0;background:var(--ash);color:var(--bone)}
body{font-family:"IM Fell English",Georgia,serif;font-size:19px;line-height:1.65;padding:0 16px 48px}
a{color:var(--gold)}a:hover{color:#e6c27f}
.top{max-width:760px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 0;border-bottom:1px solid #2a2321}
.top a.logo{white-space:nowrap;font-family:"Pirata One",Georgia,serif;font-size:30px;color:var(--bone);text-decoration:none}
.top nav{display:flex;gap:16px;font-size:16px;flex-wrap:wrap}
main{max-width:760px;margin:0 auto}
h1{font-family:"Pirata One",Georgia,serif;font-weight:400;font-size:clamp(34px,7vw,52px);line-height:1.1;margin:34px 0 6px;text-wrap:balance}
.data{color:var(--muted);font-size:15px;letter-spacing:.12em;text-transform:uppercase}
article.item{border-left:3px solid var(--blood);padding:2px 0 2px 18px;margin:28px 0}
article.item h2{font-family:"Pirata One",Georgia,serif;font-weight:400;font-size:28px;margin:0 0 6px;color:#efe4d2}
article.item p{margin:0}
.cta{margin:44px 0 24px;background:var(--iron);border:1px solid #3a2b28;padding:24px;text-align:center}
.cta h2{font-family:"Pirata One",Georgia,serif;font-weight:400;font-size:30px;margin:0 0 8px}
.btn{display:inline-block;background:var(--blood);color:#fff;text-decoration:none;padding:12px 26px;border:1px solid var(--gold);font-size:18px;margin-top:8px}
.btn:hover{background:var(--blood2);color:#fff}
.pag{display:flex;justify-content:space-between;gap:12px;margin-top:28px;font-size:16px}
ul.lista{list-style:none;padding:0}ul.lista li{border-bottom:1px solid #2a2321;padding:16px 0}
ul.lista a{font-family:"Pirata One",Georgia,serif;font-size:26px;text-decoration:none;color:#efe4d2}
ul.lista p{margin:4px 0 0;color:var(--muted);font-size:17px}
footer{max-width:760px;margin:40px auto 0;color:var(--muted);font-size:14px}`;

function pagina({ titulo, descricao, canonical, corpo, tipo = "article", rel = "" }) {
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'; form-action 'self'">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(descricao)}">
<meta property="og:type" content="${tipo}"><meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE_URL}/assets/og-image.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0c0a09"><link rel="icon" type="image/png" href="../assets/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Pirata+One&family=IM+Fell+English:ital@0;1&display=swap" rel="stylesheet">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}" crossorigin="anonymous"></script>
<meta name="google-adsense-account" content="${ADS}">${rel}
<style>${CSS}</style></head><body>
<header class="top"><a class="logo" href="../index.html">Ashem Vow</a>
<nav><a href="index.html">Novidades</a><a href="../manga.html">Mangá</a><a href="../index.html#inscricao">Seja testador</a></nav></header>
<main>${corpo}
<section class="cta"><h2>Teste fechado aberto na Google Play</h2>
<p>Inscreva-se com o e-mail da sua conta Google e receba o convite para instalar Ashem Vow antes do lançamento.</p>
<a class="btn" href="../index.html#inscricao">Quero ser testador</a></section></main>
<footer>Ashem Vow · ação e sobrevivência dark fantasy para Android · <a href="../privacidade.html">Privacidade</a></footer>
</body></html>
`;
}

const dir = path.join(RAIZ, "novidades");
fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) if (f.endsWith(".html")) fs.unlinkSync(path.join(dir, f));

grupos.forEach((g, i) => {
  const novo = grupos[i - 1], antigo = grupos[i + 1];
  const corpo = `<p class="data">Atualização de ${esc(g.data)}</p>
<h1>${esc(g.titulo)}</h1>
${g.itens.map(it => `<article class="item"><h2>${esc(it.titulo)}</h2><p>${esc(it.texto)}</p></article>`).join("\n")}
<nav class="pag">${antigo ? `<a href="${antigo.arquivo}">← ${esc(antigo.titulo)}</a>` : "<span></span>"}${novo ? `<a href="${novo.arquivo}">${esc(novo.titulo)} →</a>` : "<span></span>"}</nav>`;
  fs.writeFileSync(path.join(dir, g.arquivo), pagina({
    titulo: `${g.titulo} · Novidades de Ashem Vow`,
    descricao: g.resumo,
    canonical: `${SITE_URL}/novidades/${g.arquivo}`,
    corpo,
  }));
});

fs.writeFileSync(path.join(dir, "index.html"), pagina({
  titulo: "Novidades de Ashem Vow · todas as atualizações",
  descricao: "Todas as atualizações de Ashem Vow, jogo de ação e sobrevivência dark fantasy para Android: heróis novos, modos, eventos e correções.",
  canonical: `${SITE_URL}/novidades/`,
  tipo: "website",
  corpo: `<h1>Novidades</h1><p>Tudo o que mudou em Ashem Vow, da atualização mais recente à primeira.</p>
<ul class="lista">${grupos.map(g => `<li><span class="data">${esc(g.data)}</span><br><a href="${g.arquivo}">${esc(g.titulo)}</a><p>${esc(g.resumo)}</p></li>`).join("\n")}</ul>`,
}));

// sitemap
const manga = fs.readFileSync(path.join(RAIZ, "manga.html"), "utf8");
const m = /const VOLUMES = (\[.*?\]);\s*$/m.exec(manga);
const VOLUMES = m ? JSON.parse(m[1]) : [];
const hoje = new Date().toISOString().slice(0, 10);
const urls = [
  [`${SITE_URL}/`, hoje, "1.0"],
  [`${SITE_URL}/novidades/`, hoje, "0.8"],
  ...grupos.map(g => [`${SITE_URL}/novidades/${g.arquivo}`, iso(g.data), "0.6"]),
  [`${SITE_URL}/manga.html`, hoje, "0.8"],
];
VOLUMES.forEach((v, vi) => { for (let p = 1; p <= v.paginas.length + 1; p++) urls.push([`${SITE_URL}/manga.html?v=${vi + 1}&amp;p=${p}`, hoje, "0.5"]); });
urls.push([`${SITE_URL}/privacidade.html`, hoje, "0.2"]);
fs.writeFileSync(path.join(RAIZ, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d, pr]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod><priority>${pr}</priority></url>`).join("\n")}
</urlset>
`);
console.log(`novidades: ${grupos.length} páginas · sitemap: ${urls.length} endereços`);
