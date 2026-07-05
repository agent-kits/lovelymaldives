import { ATOLLS } from "../data/atolls.mjs";
import { priceBand } from "./ranking.mjs";

const reefWord = { excellent:"an exceptional house reef", good:"a healthy house reef", fair:"a modest house reef" };
const transferWord = {
  seaplane:"a scenic seaplane transfer from Velana International Airport",
  speedboat:"a speedboat transfer from Velana International Airport",
  domestic:"a domestic flight followed by a short speedboat transfer",
  ferry:"the public ferry network or a speedboat from Malé"
};

export function resortIntro(r){
  const a=ATOLLS[r.atoll]||{};
  const parts=[];
  parts.push(`${r.n} is ${priceBand(r).toLowerCase()==="ultra-luxury"?"an ultra-luxury":"a "+priceBand(r).toLowerCase()} resort in ${a.name}, reached by ${transferWord[r.transfer]}.`);
  parts.push(`It offers ${r.ow?"overwater and beach villas":"beach villas"} and ${reefWord[r.reef]||"reef access"}.`);
  if(a.biosphere) parts.push(`The atoll is a UNESCO Biosphere Reserve, and seasonal manta activity is a defining draw.`);
  else if(a.whalesharks) parts.push(`The surrounding atoll is known for year-round whale sharks.`);
  if(r.adults) parts.push(`It leans adults-focused and quiet.`); else if(r.family) parts.push(`It welcomes families.`);
  if(r.eco) parts.push(`Sustainability is a stated priority.`);
  return parts.join(" ");
}

export function guestIntro(g){
  const a=ATOLLS[g.atoll]||{};
  const parts=[];
  parts.push(`${g.n} is a local guesthouse island in ${a.name}, reached via ${transferWord[g.transfer]}.`);
  parts.push(`Expect ${reefWord[g.reef]||"reef snorkelling"}${g.sandbank?", a nearby sandbank":""}${g.surf?" and a named surf break":""}.`);
  if(a.whalesharks) parts.push(`The area is one of the best places in the Maldives to snorkel with whale sharks.`);
  else if(a.mantas) parts.push(`Seasonal manta encounters are within reach by boat.`);
  if(g.diving) parts.push(`Dive operators run daily trips.`);
  parts.push(`As a local island it offers guesthouse pricing rather than resort rates, with local cafés and a designated tourist ("bikini") beach.`);
  return parts.join(" ");
}

export function whyRanked(p){
  const s=p.sub; const entries=Object.entries(s).sort((a,b)=>b[1]-a[1]);
  const top=entries[0], low=entries[entries.length-1];
  const label={marine:"reef & marine life",design:"villa design",dining:"dining",service:"service",value:"value",setting:"setting & seclusion",
    beachReef:"beach & reef",access:"ease of access",experience:"local experience",activities:"activities",comfort:"comfort"};
  return `Its strongest category is ${label[top[0]]} (${(top[1]/10).toFixed(1)}); its lowest is ${label[low[0]]} (${(low[1]/10).toFixed(1)}). The overall ${(p.overall/10).toFixed(1)} is a weighted blend across all six categories using the published LovelyMaldives rubric.`;
}
