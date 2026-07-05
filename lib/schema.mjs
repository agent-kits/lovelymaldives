// JSON-LD builders — Resort/Hotel, ItemList (rankings), FAQPage, BreadcrumbList, Organization.
const SITE = "https://lovelymaldives.com";
const j = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;

export function orgSchema(){
  return j({ "@context":"https://schema.org","@type":"Organization","name":"LovelyMaldives","url":SITE,
    "logo":`${SITE}/icon.svg`,
    "description":"Independent, methodology-based rankings of Maldives resorts and guesthouse islands." });
}

export function propertySchema(p){
  const type = p.kind==="resort" ? "Resort" : "LodgingBusiness";
  return j({
    "@context":"https://schema.org","@type":type,
    "name":p.n,
    "url":`${SITE}/${p.kind==="resort"?"resorts":"guesthouses"}/${p.slug}/`,
    "address":{"@type":"PostalAddress","addressRegion":p.atollName,"addressCountry":"MV"},
    "aggregateRating":{"@type":"AggregateRating","ratingValue":(p.overall/10).toFixed(1),"bestRating":"10","ratingCount":1,"reviewCount":1,"author":{"@type":"Organization","name":"LovelyMaldives"}},
    "amenityFeature":(p.tags||[]).map(t=>({"@type":"LocationFeatureSpecification","name":t})),
    "containedInPlace":{"@type":"Place","name":p.atollName+", Maldives"}
  });
}

export function itemListSchema(items, name){
  return j({
    "@context":"https://schema.org","@type":"ItemList","name":name,
    "numberOfItems":items.length,
    "itemListElement": items.map((p,i)=>({
      "@type":"ListItem","position":i+1,"name":p.n,
      "url":`${SITE}/${p.kind==="resort"?"resorts":"guesthouses"}/${p.slug}/`
    }))
  });
}

export function faqSchema(qas){
  return j({
    "@context":"https://schema.org","@type":"FAQPage",
    "mainEntity": qas.map(([q,a])=>({"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}}))
  });
}

export function breadcrumbSchema(crumbs){
  return j({
    "@context":"https://schema.org","@type":"BreadcrumbList",
    "itemListElement": crumbs.map((c,i)=>({"@type":"ListItem","position":i+1,"name":c.name, ...(c.url?{"item":SITE+c.url}:{})}))
  });
}
