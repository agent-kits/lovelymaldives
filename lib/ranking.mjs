// LovelyMaldives ranking engine — v1
// Scores are COMPUTED from published attribute rubrics, not hand-typed. Change a
// property's attributes (or an atoll's marine flags) and every rank recomputes.
// Overall = weighted sum of category sub-scores. Sub-scores are 0–100.
import { ATOLLS } from "../data/atolls.mjs";

const clamp = (n) => Math.max(0, Math.min(99, Math.round(n)));

// ---- weights (must each sum to ~1.0) ----
export const RESORT_WEIGHTS = { marine:0.22, design:0.20, dining:0.16, service:0.18, value:0.10, setting:0.14 };
export const GUEST_WEIGHTS  = { beachReef:0.24, value:0.20, access:0.14, experience:0.16, activities:0.16, comfort:0.10 };

const REEF = { excellent:92, good:80, fair:68 };
const RESORT_TIER = { 1:96, 2:89, 3:82, 4:75, 5:68 };            // luxury signal
const RESORT_VALUE_TIER = { 1:70, 2:76, 3:82, 4:88, 5:93 };       // inverse: value-for-money
const GUEST_TIER = { 1:88, 2:80, 3:73 };                          // comfort/amenities
const GUEST_VALUE_TIER = { 1:80, 2:87, 3:93 };                    // budget = better value

export function scoreResort(r) {
  const a = ATOLLS[r.atoll] || {};
  const marine = clamp(REEF[r.reef] + (a.biosphere?6:0) + (a.mantas?3:0) + (a.whalesharks?3:0));
  const design = clamp(RESORT_TIER[r.tier] + (r.ow?2:0) + (r.since>=2015?2:0));
  const dining = clamp(RESORT_TIER[r.tier] - 2 + (r.eco?3:0));
  const service = clamp(RESORT_TIER[r.tier] + (r.tier<=2?2:0));
  const value = clamp(RESORT_VALUE_TIER[r.tier] + (r.reef==="excellent"?3:0));
  const setting = clamp((r.transfer==="seaplane"?86:78) + (r.adults?4:0) + (r.tags?.some(t=>/private|island/i.test(t))?4:0) + (a.biosphere?2:0));
  const sub = { marine, design, dining, service, value, setting };
  const overall = weighted(sub, RESORT_WEIGHTS);
  return { ...r, kind:"resort", slug:slugify(r.n), atollName:a.name, sub, overall, tierName:tierLabel(overall) };
}

export function scoreGuesthouse(g) {
  const a = ATOLLS[g.atoll] || {};
  const beachReef = clamp(REEF[g.reef] + (g.sandbank?5:0) + (g.surf?4:0));
  const value = clamp(GUEST_VALUE_TIER[g.tier]);
  const access = clamp(g.transfer==="speedboat"?90 : g.transfer==="ferry"?76 : 70);
  const experience = clamp(72 + (g.tags?.length||0)*3 + (a.biosphere?4:0));
  const activities = clamp(58 + (g.diving?10:0) + (g.surf?10:0) + (a.mantas?8:0) + (a.whalesharks?10:0) + (g.sandbank?4:0));
  const comfort = clamp(GUEST_TIER[g.tier]);
  const sub = { beachReef, value, access, experience, activities, comfort };
  const overall = weighted(sub, GUEST_WEIGHTS);
  return { ...g, kind:"guesthouse", slug:slugify(g.n), atollName:a.name, sub, overall, tierName:tierLabel(overall) };
}

function weighted(sub, w) {
  let s=0; for (const k in w) s += (sub[k]||0)*w[k];
  return Math.round(s*10)/10;
}

export function tierLabel(o) {
  if (o>=90) return "Exceptional";
  if (o>=85) return "Excellent";
  if (o>=78) return "Great";
  if (o>=70) return "Good";
  return "Solid";
}

export function priceBand(r) {
  if (r.kind==="resort") return ({1:"Ultra-luxury",2:"Luxury",3:"Premium",4:"Upscale",5:"Value"})[r.tier];
  return ({1:"Premium stay",2:"Mid-range",3:"Budget"})[r.tier];
}

export function slugify(s){ return s.toLowerCase().replace(/&/g,"and").replace(/[()]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,""); }

// Build fully-ranked lists (rank is 1-based within each kind, sorted by overall desc, tie-break by name)
export function rank(items){
  const sorted=[...items].sort((x,y)=> y.overall-x.overall || x.n.localeCompare(y.n));
  sorted.forEach((it,i)=> it.rank=i+1);
  return sorted;
}
