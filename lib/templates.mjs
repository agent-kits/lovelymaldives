import { priceBand, slugify } from "./ranking.mjs";
const SITE = "https://lovelymaldives.com";

export function shell({ title, desc, path="/", head="", body }){
  const canonical = SITE + path;
  return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="LovelyMaldives">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/css/styles.css">
${head}
</head><body>
${nav()}
${body}
${footer()}
${fab()}
<script src="/js/main.js"></script>
</body></html>`;
}

const links = [["/resorts/","Resorts"],["/guesthouses/","Guesthouses"],["/atolls/","Atolls"],["/ranking/","2026 Ranking"],["/guides/","Guides"],["/about/","About"]];

function nav(){
  return `<header class="nav"><div class="container nav-row">
<a href="/" class="logo"><span class="mark"></span><span class="logo-word">Lovely<em>Maldives</em></span></a>
<nav><ul class="nav-links">${links.map(([h,t])=>`<li><a href="${h}">${t}</a></li>`).join("")}</ul></nav>
<div class="nav-actions">
<div class="nav-search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input type="text" placeholder="Search resorts…" data-search></div>
<button class="theme-toggle" aria-label="Toggle dark mode"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg></button>
<a href="/plan/" class="btn btn-primary btn-sm">Plan My Trip</a>
<button class="nav-burger" aria-label="Open menu"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg></button>
</div></div></header>
<div class="mobile-menu">${links.map(([h,t])=>`<a href="${h}">${t}</a>`).join("")}<a href="/plan/">Plan My Trip</a></div>`;
}

function footer(){
  return `<footer class="footer"><div class="container">
<div class="footer-top">
<div><a href="/" class="logo" style="margin-bottom:16px;"><span class="mark"></span><span class="logo-word">Lovely<em>Maldives</em></span></a><p>Independent, methodology-based rankings of every resort and guesthouse island in the Maldives.</p></div>
<div><h4>Explore</h4><ul><li><a href="/resorts/">Resorts</a></li><li><a href="/guesthouses/">Guesthouses</a></li><li><a href="/atolls/">Atolls</a></li><li><a href="/ranking/">2026 Ranking</a></li></ul></div>
<div><h4>Plan</h4><ul><li><a href="/plan/">Custom Itinerary</a></li><li><a href="/guides/">Travel Guides</a></li><li><a href="/about/">Methodology</a></li></ul></div>
<div><h4>Data</h4><ul><li><a href="/data.json">Open data (JSON)</a></li><li><a href="/sitemap.xml">Sitemap</a></li><li><a href="/about/#methodology">How we score</a></li></ul></div>
<div><h4>Stay in the loop</h4><p>Once a month, no fluff.</p><form class="newsletter-form"><input type="email" placeholder="you@email.com"><button class="btn btn-gold btn-sm">Join</button></form></div>
</div>
<div class="footer-bottom"><span>© 2026 LovelyMaldives. Scores are editorial, methodology-based, and independent.</span><span>Privacy · Terms</span></div>
</div></footer>`;
}

function fab(){
  return `<button class="fab" data-open-modal><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>Send Inquiry</button>
<div class="modal-overlay"><div class="modal">
<button class="modal-close" data-close-modal aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
<span class="eyebrow">Reply within 24 hours</span><h3 class="mt-2 mb-4">Send an inquiry</h3>
<form><div class="form-field"><label>Name</label><input type="text" placeholder="Your full name"></div>
<div class="form-field"><label>Email</label><input type="email" placeholder="you@email.com"></div>
<div class="form-field"><label>Interested in</label><select><option>A specific resort</option><option>A specific guesthouse island</option><option>A custom itinerary</option></select></div>
<div class="form-field"><label>Message</label><textarea placeholder="Travel dates, party size, anything else…"></textarea></div>
<button type="submit" class="btn btn-primary" style="width:100%; justify-content:center;">Send inquiry</button></form>
</div></div>`;
}

export function ring(score, size=""){
  return `<div class="ring-score ${size}" data-score="${Math.round(score*10)}"><svg viewBox="0 0 84 84"><circle class="track" cx="42" cy="42" r="36"/><circle class="fill" cx="42" cy="42" r="36"/></svg><span class="num"></span></div>`;
}

export function card(p){
  const base = p.kind==="resort"?"resorts":"guesthouses";
  return `<article class="card" data-name="${esc(p.n.toLowerCase())}" data-atoll="${p.atoll}">
<div class="card-media"><span class="card-tag">#${p.rank}</span><img loading="lazy" src="https://picsum.photos/seed/${p.slug}/800/600" alt="${esc(p.n)}, ${esc(p.atollName)}"></div>
<div class="card-body"><span class="card-eyebrow">${esc(p.atollName)}</span><h3>${esc(p.n)}</h3>
<div class="tier-row"><span class="tier-badge tier-${slugify(p.tierName)}">${p.tierName}</span>${miniRing(p.overall)}</div>
<div class="card-price"><span class="amount">${priceBand(p)}</span><a href="/${base}/${p.slug}/" class="btn btn-ghost btn-sm">View</a></div>
</div></article>`;
}

function miniRing(score){
  return `<span class="score-chip">${(score/10).toFixed(1)}<small>/10</small></span>`;
}

export function esc(s=""){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
