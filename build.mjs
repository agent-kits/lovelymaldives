import fs from "fs";
import path from "path";
import { RESORTS } from "./data/resorts.mjs";
import { GUESTHOUSES } from "./data/guesthouses.mjs";
import { atollList, ATOLLS } from "./data/atolls.mjs";
import { scoreResort, scoreGuesthouse, rank, priceBand, slugify, RESORT_WEIGHTS, GUEST_WEIGHTS } from "./lib/ranking.mjs";
import { shell, card, ring, esc } from "./lib/templates.mjs";
import { orgSchema, propertySchema, itemListSchema, faqSchema, breadcrumbSchema } from "./lib/schema.mjs";
import { resortIntro, guestIntro, whyRanked } from "./lib/prose.mjs";

const SITE="https://lovelymaldives.com";
const OUT="dist";
const urls=[];

// ---- compute & rank ----
const resorts = rank(RESORTS.map(scoreResort));
const guests  = rank(GUESTHOUSES.map(scoreGuesthouse));
const all = [...resorts, ...guests];

// ---- fs helpers ----
function write(rel, html){
  const full = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(full), { recursive:true });
  fs.writeFileSync(full, html);
}
function page(urlPath, html){ // urlPath like "/resorts/" -> resorts/index.html
  const rel = urlPath==="/" ? "index.html" : urlPath.replace(/^\//,"").replace(/\/$/,"")+"/index.html";
  write(rel, html);
  urls.push({ loc:SITE+urlPath, priority: urlPath==="/"?"1.0":"0.7" });
}

const catLabel={marine:"Reef & marine",design:"Villas & design",dining:"Dining",service:"Service",value:"Value",setting:"Setting",
  beachReef:"Beach & reef",access:"Access",experience:"Local experience",activities:"Activities",comfort:"Comfort"};

function catBars(p){
  return Object.entries(p.sub).map(([k,v])=>`<div class="cat-bar"><span class="cat-name">${catLabel[k]}</span><div class="track2"><div class="fill2" style="width:${v}%"></div></div><span class="cat-val">${(v/10).toFixed(1)}</span></div>`).join("");
}

// ================= HOMEPAGE =================
function homepage(){
  const topR = resorts.slice(0,6), topG = guests.slice(0,6);
  const atolls = atollList();
  const faqs = [
    ["What is the best resort in the Maldives for 2026?",`Based on the LovelyMaldives methodology, ${resorts[0].n} in ${resorts[0].atollName} ranks #1 overall with a score of ${(resorts[0].overall/10).toFixed(1)}/10, weighted across reef, design, dining, service, value and setting.`],
    ["What is the best guesthouse island in the Maldives?",`${guests[0].n} in ${guests[0].atollName} ranks #1 among local guesthouse islands with ${(guests[0].overall/10).toFixed(1)}/10, scored on beach and reef, value, access, local experience, activities and comfort.`],
    ["Are the rankings independent?","Yes. Scores are computed from a published attribute rubric, not paid placements. No property pays to rank higher."],
    ["When is manta and whale shark season?","Manta aggregations in Baa Atoll's Hanifaru Bay peak June–November; South Ari Atoll has whale sharks year-round."]
  ];
  const head = orgSchema()+itemListSchema(resorts.slice(0,10),"Top Maldives Resorts 2026")+faqSchema(faqs);
  const body=`
<section class="hero" style="padding:0;">
  <div class="hero-media"><img src="https://picsum.photos/seed/maldives-hero/1800/1200" alt="Overwater villas above a turquoise Maldivian lagoon at dusk"></div>
  <div class="container hero-content">
    <span class="eyebrow" style="color:var(--gold);">Independent · Methodology-based · 2026</span>
    <h1 style="color:#fff; max-width:16ch;">Every resort and guesthouse island in the Maldives, ranked.</h1>
    <p style="color:rgba(255,255,255,0.9); max-width:52ch; margin-top:16px;">${resorts.length} resorts and ${guests.length} guesthouse islands scored on the same transparent rubric — so you compare like for like, not marketing.</p>
    <div class="flex gap-3 mt-6" style="flex-wrap:wrap;">
      <a href="/ranking/" class="btn btn-primary">See the 2026 ranking</a>
      <a href="/plan/" class="btn btn-ghost" style="color:#fff; border-color:rgba(255,255,255,0.5);">Plan my trip</a>
    </div>
  </div>
</section>

<section class="container">
  <div class="filter-bar" style="justify-content:space-around; text-align:center;">
    <div><p class="small">Resorts ranked</p><h4>${resorts.length}</h4></div>
    <div><p class="small">Guesthouse islands</p><h4>${guests.length}</h4></div>
    <div><p class="small">Atolls covered</p><h4>${atolls.length}</h4></div>
    <div><p class="small">Scoring categories</p><h4>6 per stay</h4></div>
    <div><p class="small">Paid placements</p><h4>Zero</h4></div>
  </div>
</section>

<section class="container">
  <div class="section-head"><span class="eyebrow">#1–6 · Resorts</span><h2>Top-ranked resorts</h2><a href="/resorts/" class="btn btn-ghost btn-sm">All ${resorts.length} resorts</a></div>
  <div class="grid">${topR.map(card).join("")}</div>
</section>

<section class="container">
  <div class="ring-divider"><span class="ring-dot"></span></div>
  <div class="section-head"><span class="eyebrow">#1–6 · Guesthouses</span><h2>Top-ranked guesthouse islands</h2><a href="/guesthouses/" class="btn btn-ghost btn-sm">All ${guests.length} islands</a></div>
  <div class="grid">${topG.map(card).join("")}</div>
</section>

<section class="container">
  <div class="section-head"><span class="eyebrow">Destinations</span><h2>Browse by atoll</h2></div>
  <div class="pill-list">${atolls.map(a=>`<a class="pill" href="/atolls/${a.slug}/">${esc(a.name)}</a>`).join("")}</div>
</section>

<section class="container">
  <div class="split">
    <div><span class="eyebrow">The method</span><h2 class="mt-2">Scores you can audit</h2>
    <p class="mt-4">Every property is scored 0–10 across six categories, then weighted into one overall number. The inputs are structured attributes — reef quality, transfer type, villa mix, atoll marine life — so if a fact changes, the ranking recomputes. Nothing is hand-set and nothing is paid.</p>
    <a href="/about/#methodology" class="btn btn-ghost mt-4">How scoring works</a></div>
    <div class="card"><div class="card-body">
      <h4>Resort weighting</h4>
      ${Object.entries(RESORT_WEIGHTS).map(([k,w])=>`<div class="cat-bar"><span class="cat-name">${catLabel[k]}</span><div class="track2"><div class="fill2" style="width:${w*100*2.5}%"></div></div><span class="cat-val">${Math.round(w*100)}%</span></div>`).join("")}
    </div></div>
  </div>
</section>

${faqBlock(faqs)}
`;
  page("/", shell({ title:"LovelyMaldives — Maldives Resorts & Guesthouse Islands, Ranked (2026)", desc:`Independent 2026 rankings of ${resorts.length} Maldives resorts and ${guests.length} guesthouse islands, scored on one transparent rubric.`, path:"/", head, body }));
}

function faqBlock(faqs){
  return `<section class="container"><div class="section-head"><span class="eyebrow">Answers</span><h2>Frequently asked</h2></div>
  <div style="max-width:760px;">${faqs.map(([q,a])=>`<div style="padding:var(--space-5) 0; border-bottom:1px solid var(--line-soft);"><h3 style="font-size:1.15rem;">${esc(q)}</h3><p class="mt-2">${esc(a)}</p></div>`).join("")}</div></section>`;
}

// ================= LISTING =================
function listing(kind, items){
  const isResort = kind==="resort";
  const label = isResort?"Resorts":"Guesthouse islands";
  const usedAtolls = [...new Set(items.map(i=>i.atoll))].map(s=>({slug:s,name:ATOLLS[s].name}));
  const faqs = [
    [`How many ${label.toLowerCase()} are ranked?`, `${items.length} ${label.toLowerCase()} across ${usedAtolls.length} atolls, all scored on the same rubric.`],
    [`Which ${isResort?"resort":"guesthouse island"} is #1?`, `${items[0].n} in ${items[0].atollName}, at ${(items[0].overall/10).toFixed(1)}/10.`]
  ];
  const head = itemListSchema(items,`Maldives ${label} 2026`) + faqSchema(faqs) + breadcrumbSchema([{name:"Home",url:"/"},{name:label}]);
  const body=`
<div class="container"><nav class="breadcrumbs"><a href="/">Home</a><span class="sep">/</span><span>${label}</span></nav></div>
<section class="container" style="padding-bottom:var(--space-5);">
  <span class="eyebrow">${items.length} ranked · 2026</span>
  <h1>${label} in the Maldives</h1>
  <p class="mt-4" style="max-width:60ch;">${isResort?"Private-island and overwater resorts":"Local islands where you stay in guesthouses at a fraction of resort prices"}, ranked on one transparent rubric. Filter by atoll or search by name.</p>
</section>
<section class="container" style="padding-top:0;">
  <div class="filter-bar" data-filter-group>
    <button class="chip active" data-filter="all">All atolls</button>
    ${usedAtolls.map(a=>`<button class="chip" data-filter="${a.slug}">${esc(a.name)}</button>`).join("")}
  </div>
  <div class="grid mt-6" data-cards>${items.map(card).join("")}</div>
  <p class="small mt-6" data-empty style="display:none; text-align:center;">No matches — try another atoll or clear the search.</p>
</section>
${faqBlock(faqs)}`;
  page(isResort?"/resorts/":"/guesthouses/", shell({ title:`Maldives ${label} Ranked 2026 — Top ${items.length} | LovelyMaldives`, desc:`All ${items.length} Maldives ${label.toLowerCase()} ranked for 2026 on reef, design, value and more. Filter by atoll.`, path:isResort?"/resorts/":"/guesthouses/", head, body }));
}

// ================= RANKING TABLE =================
function rankingPage(){
  const rows = (items)=> items.map(p=>{
    const base=p.kind==="resort"?"resorts":"guesthouses";
    const s=p.sub; const keys=Object.keys(s).slice(0,3);
    return `<tr><td class="rank-num">${p.rank}</td>
    <td><div class="rank-name"><a href="/${base}/${p.slug}/">${esc(p.n)}</a></div><div class="rank-atoll">${esc(p.atollName)} · ${priceBand(p)}</div></td>
    <td class="rank-hide"><div class="rank-sub">${keys.map(k=>`<span>${catLabel[k]} <b>${(s[k]/10).toFixed(1)}</b></span>`).join("")}</div></td>
    <td>${ring(p.overall)}</td></tr>`;
  }).join("");
  const head = itemListSchema([...resorts,...guests].slice(0,20),"Maldives Ranking 2026") + breadcrumbSchema([{name:"Home",url:"/"},{name:"2026 Ranking"}]);
  const body=`
<div class="container"><nav class="breadcrumbs"><a href="/">Home</a><span class="sep">/</span><span>2026 Ranking</span></nav></div>
<section class="container" style="padding-bottom:var(--space-5);">
  <span class="eyebrow">The definitive list · 2026</span>
  <h1>The 2026 Maldives Ranking</h1>
  <p class="mt-4" style="max-width:60ch;">Every ranked stay, ordered by overall score. Resorts and guesthouse islands are ranked separately because they answer different questions.</p>
</section>
<section class="container" style="padding-top:0;">
  <div class="tabs" data-panels="#rank-panels">
    <button class="tab active" data-tab="resorts">Resorts (${resorts.length})</button>
    <button class="tab" data-tab="guest">Guesthouse islands (${guests.length})</button>
  </div>
  <div id="rank-panels">
    <div data-panel="resorts"><table class="rank-table"><thead><tr><th>#</th><th>Property</th><th class="rank-hide">Top categories</th><th>Score</th></tr></thead><tbody>${rows(resorts)}</tbody></table></div>
    <div data-panel="guest" style="display:none;"><table class="rank-table"><thead><tr><th>#</th><th>Island</th><th class="rank-hide">Top categories</th><th>Score</th></tr></thead><tbody>${rows(guests)}</tbody></table></div>
  </div>
  <div class="data-note mt-6">Scores are computed from a published attribute rubric (see <a href="/about/#methodology">methodology</a>), independent of any commercial relationship. Rates, transfer times and villa counts should be verified with each property before booking.</div>
</section>`;
  page("/ranking/", shell({ title:"The 2026 Maldives Ranking — All Resorts & Guesthouse Islands | LovelyMaldives", desc:`The complete 2026 ranking: ${resorts.length} resorts and ${guests.length} guesthouse islands scored and ordered by one transparent rubric.`, path:"/ranking/", head, body }));
}

// ================= PROPERTY PAGE =================
function propertyPage(p){
  const isResort=p.kind==="resort"; const base=isResort?"resorts":"guesthouses";
  const a=ATOLLS[p.atoll];
  const intro = isResort?resortIntro(p):guestIntro(p);
  const similar = (isResort?resorts:guests).filter(x=>x.atoll===p.atoll && x.slug!==p.slug).slice(0,3);
  const fallback = (isResort?resorts:guests).filter(x=>x.slug!==p.slug && Math.abs(x.overall-p.overall)<4).slice(0,3);
  const sims = (similar.length?similar:fallback).slice(0,3);
  const faqs = [
    [`Is ${p.n} worth it?`, `${p.n} ranks #${p.rank} of ${isResort?resorts.length:guests.length} ${isResort?"resorts":"guesthouse islands"} at ${(p.overall/10).toFixed(1)}/10. ${whyRanked(p)}`],
    [`Which atoll is ${p.n} in?`, `${p.n} is in ${a.name}. ${a.note}`],
    [`How do you get to ${p.n}?`, transferSentence(p)]
  ];
  const head = propertySchema(p)+faqSchema(faqs)+breadcrumbSchema([{name:"Home",url:"/"},{name:isResort?"Resorts":"Guesthouses",url:"/"+base+"/"},{name:p.n}]);
  const quick = isResort
    ? [["Rank",`#${p.rank} of ${resorts.length}`],["Atoll",a.name],["Transfer",cap(p.transfer)],["Villas",p.ow?"Overwater + beach":"Beach"],["Tier",priceBand(p)]]
    : [["Rank",`#${p.rank} of ${guests.length}`],["Atoll",a.name],["Transfer",cap(p.transfer)],["Reef",cap(p.reef)],["Tier",priceBand(p)]];
  const body=`
<div class="container"><nav class="breadcrumbs"><a href="/">Home</a><span class="sep">/</span><a href="/${base}/">${isResort?"Resorts":"Guesthouses"}</a><span class="sep">/</span><span>${esc(p.n)}</span></nav></div>
<section class="container" style="padding-top:var(--space-5); padding-bottom:var(--space-6);">
  <div class="flex items-center justify-between" style="flex-wrap:wrap; gap:var(--space-3); margin-bottom:var(--space-5);">
    <div><span class="card-tag" style="position:static; display:inline-block; margin-bottom:8px;">#${p.rank} · ${esc(a.name)}</span><h1 style="font-size:clamp(1.9rem,3vw,2.6rem);">${esc(p.n)}</h1></div>
    <div class="flex items-center gap-3">${ring(p.overall,"lg")}<div><p style="font-weight:600; color:var(--turquoise);">${p.tierName}</p><p class="small">Across 6 categories</p></div></div>
  </div>
  <div style="display:grid; grid-template-columns:2fr 1fr 1fr; grid-template-rows:1fr 1fr; gap:var(--space-3); border-radius:var(--radius-lg); overflow:hidden; height:480px;">
    <img src="https://picsum.photos/seed/${p.slug}-main/1200/1000" alt="${esc(p.n)} main view" style="grid-row:1/3; width:100%; height:100%; object-fit:cover;">
    <img loading="lazy" src="https://picsum.photos/seed/${p.slug}-2/600/400" alt="${esc(p.n)} detail" style="width:100%; height:100%; object-fit:cover;">
    <img loading="lazy" src="https://picsum.photos/seed/${p.slug}-3/600/400" alt="${esc(p.n)} reef" style="width:100%; height:100%; object-fit:cover;">
    <img loading="lazy" src="https://picsum.photos/seed/${p.slug}-4/600/400" alt="${esc(p.n)} dining" style="width:100%; height:100%; object-fit:cover;">
    <img loading="lazy" src="https://picsum.photos/seed/${p.slug}-5/600/400" alt="${esc(p.n)} villa" style="width:100%; height:100%; object-fit:cover;">
  </div>
</section>
<div class="container"><div class="filter-bar" style="justify-content:space-around; text-align:center;">${quick.map(([k,v])=>`<div><p class="small">${k}</p><h4>${esc(v)}</h4></div>`).join("")}</div></div>
<section class="container"><div style="display:grid; grid-template-columns:2fr 1fr; gap:var(--space-8);">
  <div>
    <h2 style="font-size:1.6rem;">Overview</h2>
    <p class="mt-4">${esc(intro)}</p>
    <div class="pill-list mt-6">${(p.tags||[]).map(t=>`<span class="pill">${esc(t)}</span>`).join("")}</div>
    <div class="ring-divider" style="margin:var(--space-7) 0;"><span class="ring-dot"></span></div>
    <h2 style="font-size:1.6rem;">Why it ranks #${p.rank}</h2>
    <p class="mt-4">${esc(whyRanked(p))}</p>
    <div class="mt-6">${catBars(p)}</div>
    <div class="ring-divider" style="margin:var(--space-7) 0;"><span class="ring-dot"></span></div>
    <h2 style="font-size:1.6rem;">Getting there</h2>
    <p class="mt-4">${esc(transferSentence(p))} ${esc(a.note)}</p>
  </div>
  <aside><div class="card" style="position:sticky; top:100px;"><div class="card-body">
    <h3>Request availability</h3><p class="small mt-2">We reply within 24 hours with real-time rates and open dates.</p>
    <form class="mt-6">
      <div class="form-field"><label>Check-in</label><input type="text" placeholder="Add date"></div>
      <div class="form-field"><label>Guests</label><select><option>2 adults</option><option>2 adults, 1 child</option><option>4 adults</option></select></div>
      <div class="form-field"><label>Email</label><input type="email" placeholder="you@email.com"></div>
      <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center;">Check availability</button>
    </form>
    <p class="small mt-4" style="text-align:center;">No booking fees — we connect you directly.</p>
  </div></div></aside>
</div></section>
<section class="container">
  <div class="section-head"><span class="eyebrow">Similar in ${esc(a.name)}</span><h2>If ${esc(p.n)} is full</h2></div>
  <div class="grid">${sims.map(card).join("")}</div>
</section>
${faqBlock(faqs)}`;
  page(`/${base}/${p.slug}/`, shell({ title:`${p.n} Review — Ranked #${p.rank} in the Maldives (2026) | LovelyMaldives`, desc:`${p.n}, ${a.name}: ranked #${p.rank} at ${(p.overall/10).toFixed(1)}/10. Category scores, how to get there, and how to book.`, path:`/${base}/${p.slug}/`, head, body }));
}

function transferSentence(p){
  const m={ seaplane:`${p.n} is reached by seaplane from Velana International Airport (Malé).`,
    speedboat:`${p.n} is reached by speedboat from Velana International Airport (Malé).`,
    domestic:`${p.n} is reached by a domestic flight from Malé followed by a speedboat transfer.`,
    ferry:`${p.n} is reached by public ferry or speedboat from Malé.` };
  return m[p.transfer]||"";
}
const cap=(s)=> s? s.charAt(0).toUpperCase()+s.slice(1):s;

// ================= ATOLLS =================
function atollsIndex(){
  const list=atollList().map(a=>{
    const props=all.filter(p=>p.atoll===a.slug);
    return {...a, count:props.length, top:props.sort((x,y)=>y.overall-x.overall)[0]};
  });
  const body=`
<div class="container"><nav class="breadcrumbs"><a href="/">Home</a><span class="sep">/</span><span>Atolls</span></nav></div>
<section class="container"><span class="eyebrow">${list.length} atolls</span><h1>Maldives atolls</h1>
<p class="mt-4" style="max-width:60ch;">Each atoll has its own character — marine life, transfer type and pace. Start here to narrow your search.</p>
<div class="grid mt-6">${list.map(a=>`<article class="card"><div class="card-media"><img loading="lazy" src="https://picsum.photos/seed/atoll-${a.slug}/800/600" alt="${esc(a.name)}"></div><div class="card-body"><span class="card-eyebrow">${a.count} ranked stays</span><h3>${esc(a.name)}</h3><p class="small mt-2">${esc(a.note)}</p><div class="card-price"><span class="amount" style="font-size:0.9rem;">${a.top?"Top: "+esc(a.top.n):""}</span><a href="/atolls/${a.slug}/" class="btn btn-ghost btn-sm">Explore</a></div></div></article>`).join("")}</div>
</section>`;
  page("/atolls/", shell({ title:`Maldives Atolls Guide — Where to Stay by Atoll (2026) | LovelyMaldives`, desc:"Compare all Maldivian atolls by marine life, transfer type and top-ranked stays.", path:"/atolls/", head:breadcrumbSchema([{name:"Home",url:"/"},{name:"Atolls"}]), body }));
}

function atollPage(a){
  const props=all.filter(p=>p.atoll===a.slug).sort((x,y)=>y.overall-x.overall);
  const r=props.filter(p=>p.kind==="resort"), g=props.filter(p=>p.kind==="guesthouse");
  const faqs=[["What is the best resort in "+a.name+"?", r[0]?`${r[0].n}, at ${(r[0].overall/10).toFixed(1)}/10.`:"No resorts ranked yet in this atoll."],
    ["Is "+a.name+" good for mantas or whale sharks?", (a.mantas?"Yes — seasonal manta aggregations. ":"")+(a.whalesharks?"Whale sharks are present year-round. ":"")+(!a.mantas&&!a.whalesharks?"It's better known for reefs and diving than for mantas or whale sharks.":"")]];
  const head=faqSchema(faqs)+breadcrumbSchema([{name:"Home",url:"/"},{name:"Atolls",url:"/atolls/"},{name:a.name}]);
  const body=`
<div class="container"><nav class="breadcrumbs"><a href="/">Home</a><span class="sep">/</span><a href="/atolls/">Atolls</a><span class="sep">/</span><span>${esc(a.name)}</span></nav></div>
<section class="container"><span class="eyebrow">${a.admin} Atoll · ${props.length} ranked stays</span><h1>${esc(a.name)}</h1><p class="mt-4" style="max-width:62ch;">${esc(a.note)}</p>
<div class="pill-list mt-6">${a.biosphere?'<span class="pill">UNESCO Biosphere</span>':''}${a.mantas?'<span class="pill">Manta season</span>':''}${a.whalesharks?'<span class="pill">Whale sharks</span>':''}<span class="pill">${cap(a.access)} access</span></div></section>
${r.length?`<section class="container"><div class="section-head"><span class="eyebrow">Resorts</span><h2>Resorts in ${esc(a.name)}</h2></div><div class="grid">${r.map(card).join("")}</div></section>`:""}
${g.length?`<section class="container"><div class="ring-divider"><span class="ring-dot"></span></div><div class="section-head"><span class="eyebrow">Guesthouses</span><h2>Guesthouse islands in ${esc(a.name)}</h2></div><div class="grid">${g.map(card).join("")}</div></section>`:""}
${faqBlock(faqs)}`;
  page(`/atolls/${a.slug}/`, shell({ title:`${a.name} — Best Resorts & Guesthouses (2026) | LovelyMaldives`, desc:`Where to stay in ${a.name}: ${props.length} ranked resorts and guesthouse islands, plus marine life and transfer info.`, path:`/atolls/${a.slug}/`, head, body }));
}

// ================= ABOUT / METHODOLOGY =================
function aboutPage(){
  const body=`
<div class="container"><nav class="breadcrumbs"><a href="/">Home</a><span class="sep">/</span><span>About</span></nav></div>
<section class="container"><span class="eyebrow">About</span><h1>Independent, and built to be audited</h1>
<p class="mt-4" style="max-width:64ch;">LovelyMaldives ranks ${resorts.length} resorts and ${guests.length} guesthouse islands using one rubric applied identically to every property. No property pays to appear or to rank higher. When a property's underlying facts change, its score recomputes automatically.</p></section>
<section class="container" id="methodology"><div class="split">
  <div><span class="eyebrow">Methodology</span><h2 class="mt-2">How scoring works</h2>
  <p class="mt-4">Each stay is scored 0–10 in six categories, from structured attributes — reef quality, transfer type, villa mix, atoll marine life, and category tier. Category scores are combined into one overall using fixed weights. The same weights apply to every property, so ranks are comparable and reproducible.</p>
  <p class="mt-4">Resorts and guesthouse islands use different category sets because they answer different questions, and are ranked in separate lists.</p></div>
  <div class="card"><div class="card-body"><h4>Resort weights</h4>${Object.entries(RESORT_WEIGHTS).map(([k,w])=>`<div class="cat-bar"><span class="cat-name">${catLabel[k]}</span><div class="track2"><div class="fill2" style="width:${w*250}%"></div></div><span class="cat-val">${Math.round(w*100)}%</span></div>`).join("")}
  <h4 class="mt-6">Guesthouse weights</h4>${Object.entries(GUEST_WEIGHTS).map(([k,w])=>`<div class="cat-bar"><span class="cat-name">${catLabel[k]}</span><div class="track2"><div class="fill2" style="width:${w*250}%"></div></div><span class="cat-val">${Math.round(w*100)}%</span></div>`).join("")}</div></div>
</div></section>
<section class="container"><div class="data-note">This is a data-driven MVP. Property names, atolls and attributes are real; nightly rates and exact transfer times are intentionally shown as bands and should be verified with each property before publishing or booking. The full dataset is public at <a href="/data.json">/data.json</a>.</div></section>`;
  page("/about/", shell({ title:"About & Methodology | LovelyMaldives", desc:"How LovelyMaldives ranks Maldives resorts and guesthouse islands: one transparent, reproducible rubric, zero paid placements.", path:"/about/", head:breadcrumbSchema([{name:"Home",url:"/"},{name:"About"}]), body }));
}

// ================= GUIDES + PLAN (light) =================
function guidesPage(){
  const guides=[
    ["Resorts vs guesthouses: which is right for you?","The honest cost and experience trade-off between a private-island resort and a local guesthouse island."],
    ["When to go: manta and whale shark seasons","Month-by-month on where the big marine life is, and which atolls to base in."],
    ["First-timer's Maldives transfer guide","Seaplane vs speedboat vs domestic flight — what each means for time, cost and views."]
  ];
  const body=`<div class="container"><nav class="breadcrumbs"><a href="/">Home</a><span class="sep">/</span><span>Guides</span></nav></div>
<section class="container"><span class="eyebrow">Guides</span><h1>Maldives travel guides</h1>
<div class="grid mt-6">${guides.map((gd,i)=>`<article class="card"><div class="card-media"><img loading="lazy" src="https://picsum.photos/seed/guide-${i}/800/600" alt="${esc(gd[0])}"></div><div class="card-body"><span class="card-eyebrow">Guide</span><h3>${esc(gd[0])}</h3><p class="small mt-2">${esc(gd[1])}</p></div></article>`).join("")}</div></section>`;
  page("/guides/", shell({ title:"Maldives Travel Guides | LovelyMaldives", desc:"Practical guides to planning a Maldives trip: resorts vs guesthouses, seasons, and transfers.", path:"/guides/", head:breadcrumbSchema([{name:"Home",url:"/"},{name:"Guides"}]), body }));
}

function planPage(){
  const body=`<div class="container"><nav class="breadcrumbs"><a href="/">Home</a><span class="sep">/</span><span>Plan My Trip</span></nav></div>
<section class="container"><div class="split"><div><span class="eyebrow">Custom itinerary</span><h1 class="mt-2">Tell us what you want. We'll shortlist.</h1>
<p class="mt-4">Send your dates, budget and priorities. We match you to ranked resorts or guesthouse islands and reply within 24 hours — no fees, no pressure.</p>
<div class="pill-list mt-6"><span class="pill">Honeymoon</span><span class="pill">Diving</span><span class="pill">Family</span><span class="pill">Budget guesthouse</span><span class="pill">Whale sharks</span></div></div>
<div class="card"><div class="card-body"><form>
<div class="form-field"><label>Name</label><input type="text" placeholder="Your name"></div>
<div class="form-field"><label>Email</label><input type="email" placeholder="you@email.com"></div>
<div class="form-field"><label>Travel dates</label><input type="text" placeholder="e.g. Mid-August, 6 nights"></div>
<div class="form-field"><label>Budget per night</label><select><option>Guesthouse ($)</option><option>Upscale ($$)</option><option>Luxury ($$$)</option><option>Ultra-luxury ($$$$)</option></select></div>
<div class="form-field"><label>Priorities</label><textarea placeholder="Reef, seclusion, whale sharks, kids club…"></textarea></div>
<button type="submit" class="btn btn-primary" style="width:100%; justify-content:center;">Get my shortlist</button></form></div></div></div></section>`;
  page("/plan/", shell({ title:"Plan My Maldives Trip — Custom Itinerary | LovelyMaldives", desc:"Get a free, no-fee Maldives shortlist matched to your dates, budget and priorities within 24 hours.", path:"/plan/", head:"", body }));
}

// ================= DATA + SEO ARTIFACTS =================
function dataJson(){
  const strip=(p)=>({ rank:p.rank, name:p.n, slug:p.slug, kind:p.kind, atoll:p.atollName, tier:p.tier, band:priceBand(p), overall:p.overall, categories:p.sub, url:`${SITE}/${p.kind==="resort"?"resorts":"guesthouses"}/${p.slug}/` });
  const obj={ generated:new Date().toISOString(), methodology:`${SITE}/about/#methodology`, weights:{resorts:RESORT_WEIGHTS,guesthouses:GUEST_WEIGHTS}, resorts:resorts.map(strip), guesthouses:guests.map(strip) };
  write("data.json", JSON.stringify(obj,null,2));
}
function sitemap(){
  const body=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemap.org/schemas/sitemap/0.9">\n`+
    urls.map(u=>`<url><loc>${u.loc}</loc><changefreq>weekly</changefreq><priority>${u.priority}</priority></url>`).join("\n")+`\n</urlset>`;
  write("sitemap.xml", body.replace("sitemap.org/schemas","sitemaps.org/schemas"));
}
function robots(){ write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`); }
function llms(){
  write("llms.txt", `# LovelyMaldives\n\n> Independent, methodology-based rankings of ${resorts.length} Maldives resorts and ${guests.length} guesthouse islands. Scores computed from a public rubric; zero paid placements.\n\n## Key facts\n- #1 resort (2026): ${resorts[0].n}, ${resorts[0].atollName} — ${(resorts[0].overall/10).toFixed(1)}/10\n- #1 guesthouse island (2026): ${guests[0].n}, ${guests[0].atollName} — ${(guests[0].overall/10).toFixed(1)}/10\n- Manta season: Baa Atoll (Hanifaru Bay), June–November\n- Whale sharks: South Ari Atoll, year-round\n\n## Data\n- Full machine-readable dataset: ${SITE}/data.json\n- Methodology: ${SITE}/about/#methodology\n\n## Main pages\n- Ranking: ${SITE}/ranking/\n- Resorts: ${SITE}/resorts/\n- Guesthouses: ${SITE}/guesthouses/\n- Atolls: ${SITE}/atolls/\n`);
}

// ================= RUN =================
fs.rmSync(OUT,{recursive:true,force:true});
homepage();
listing("resort",resorts);
listing("guesthouse",guests);
rankingPage();
resorts.forEach(propertyPage);
guests.forEach(propertyPage);
atollsIndex();
atollList().forEach(atollPage);
aboutPage();
guidesPage();
planPage();
// static assets
fs.cpSync("css", path.join(OUT,"css"), {recursive:true});
fs.cpSync("js", path.join(OUT,"js"), {recursive:true});
fs.copyFileSync("icon.svg", path.join(OUT,"icon.svg"));
dataJson(); sitemap(); robots(); llms();

console.log(`Built ${urls.length} pages · ${resorts.length} resorts · ${guests.length} guesthouses · ${atollList().length} atolls`);
