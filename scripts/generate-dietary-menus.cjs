// Generate the six dietary-menu pages from menu.html and menu-es.html.
// Run: node scripts/generate-dietary-menus.cjs after updating either master menu.
const dietKeys=['complete','vegetarian','vegan','gluten-free'];
const labels={en:['Complete Menu','Vegetarian Menu','Vegan Menu','Gluten-Free Menu'],es:['Menú completo','Menú vegetariano','Menú vegano','Menú sin gluten']};
const base=(lang,diet)=>diet==='complete'?(lang==='es'?'/menu-es':'/menu'):'/menu-'+diet+(lang==='es'?'-es':'');
const nav=(lang,active,home=false)=>'<nav class="diet-menu-nav" aria-label="'+(lang==='es'?'Explora nuestros menús':'Explore our menus')+'"><h2 style="margin:0 0 12px;font-size:24px;text-align:center">'+(lang==='es'?'Explora nuestros menús':'Explore our menus')+'</h2><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-width:600px;margin:0 auto 24px">'+dietKeys.map((key,i)=>'<a class="button'+(home&&key==='complete'?' dark':'')+'" href="'+base(lang,key)+'"'+(key===active?' aria-current="page"':'')+' style="margin:0;text-align:center;display:flex;align-items:center;justify-content:center;min-height:48px;white-space:normal;line-height:1.4;'+(key===active?'background:#465548;color:#fff;border-color:#465548;':'')+'">'+labels[lang][i]+'</a>').join('')+'</div></nav>';
const sectionRe=/<section class="menu-section">[\s\S]*?<\/section>/g;
const articleRe=/<article class="dish">[\s\S]*?<\/article>/g;
const schemaRe=/<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
function addMasterNav(src,lang){if(src.includes('class="diet-menu-nav"'))return src;return src.replace(/<\/h1>/,'</h1>'+nav(lang,'complete'));}
function addHomeNav(src,lang){if(src.includes('class="diet-menu-nav"'))return src;return src.replace(/(<div class="menu-controls">)<a class="button dark" href="\/menu(?:-es|\.html)?">[\s\S]*?<\/a>/,nav(lang,null,true)+'$1');}
function generate(master,lang,diet){
  const es=lang==='es', title=labels[lang][dietKeys.indexOf(diet)], url='https://purposepv.com'+base(lang,diet);
  let src=master.replace(/<nav class="diet-menu-nav"[\s\S]*?<\/nav>/,'');
  const schema=JSON.parse(src.match(schemaRe)[1]);
  const sections=[...src.matchAll(sectionRe)];
  if(sections.length!==9||schema.hasMenuSection.length!==9)throw Error('Master menu structure changed; review filtering rules.');
  const newSections=[];
  let sectionIndex=0;
  src=src.replace(sectionRe,section=>{
    const i=sectionIndex++, original=schema.hasMenuSection[i], articles=[...section.matchAll(articleRe)];
    if(articles.length!==original.hasMenuItem.length)throw Error('Schema and visible menu differ: '+original.name);
    const selected=[];
    const matchDiet=(a,item)=>{const dietTags=item.suitableForDiet||[];return dietTags.includes('https://schema.org/'+(diet==='vegan'?'VeganDiet':'GlutenFreeDiet'));};
    let body=section.replace(articleRe,a=>{
      const n=articles.findIndex(m=>m[0]===a),item=original.hasMenuItem[n], name=item.name, desc=item.description||'';
      const vegApp=/^(Samosa|Pappadum)$/i.test(name);
      const vegProtein=/^(Homemade Paneer|Paneer casero|Mixed Vegetables|Verduras mixtas)$/i.test(name);
      let include=diet==='vegetarian'?(i===0?vegApp:i===2?vegProtein:true):diet==='vegan'?matchDiet(a,item):matchDiet(a,item)||i===1||i===2;
      // The menu explicitly describes its curries as made without gluten ingredients.
      // Only explicitly marked vegan items are included, not dairy-free-only dishes.
      if(!include)return '';
      let copy={...item};
      if(diet==='vegetarian'&&i===1&&/Butter Masala/.test(name)){
        a=a.replace(/<p><strong>[^<]*<\/strong>[\s\S]*?<\/p>/, '');
        copy.description=desc.split(' · ')[0]+' · '+desc.split(' · ').slice(1,3).join(' · ');
        const recommendation=es?'Prueba esta salsa con nuestro paneer casero.':'Try this gravy with our homemade paneer.';
        a=a.replace('</article>','<p>'+recommendation+'</p></article>');
        copy.description=(a.match(/<p>(.*?)<\/p>/)||[])[1]+' · '+recommendation;
      }
      if(diet==='vegetarian')copy.suitableForDiet=[...new Set([...(copy.suitableForDiet||[]),'https://schema.org/VegetarianDiet'])];
      if(diet==='gluten-free'&&i===1)copy.suitableForDiet=[...new Set([...(copy.suitableForDiet||[]),'https://schema.org/GlutenFreeDiet'])];
      selected.push(copy);return a;
    });
    if(!selected.length)return '';
    if(diet==='vegetarian'&&i===1)body=body.replace(/; lamb shank has its own portions\.|; el chamberete de cordero tiene porciones propias\./g,'.');
    if(diet==='vegetarian'&&i===2)body=body.replace(/<p class="note">[\s\S]*?<\/p>/g,'');
    if(diet==='vegan'&&i===6)body=body.replace(/<p class="section-note">[\s\S]*?<\/p>/, '<p class="section-note">'+(es?'Roti artesanal, cocinado al momento en nuestro tandoor y servido cortado en cuatro piezas.':'Artisanal roti, freshly prepared to order in our tandoor, served cut into four pieces.')+'</p>');
    newSections.push({...original,hasMenuItem:selected});return body;
  });
  // Replace the general menu introduction with a concise diet-specific introduction.
  const notice=es?'Preparamos estos platillos con los ingredientes indicados en nuestro menú. Compartimos cocina y equipos; existe la posibilidad de contacto cruzado. Si tienes alergias, intolerancias o enfermedad celíaca, avísanos antes de pedir.':'These dishes reflect the ingredient classifications in our menu. We share kitchen facilities and equipment, so cross-contact is possible. Please advise us before ordering if you have allergies, intolerances or coeliac disease.';
  const intro=es?(diet==='vegetarian'?'Explora nuestra selección sin carne, aves ni mariscos; contiene opciones con lácteos y huevo.':diet==='vegan'?'Explora los platillos de nuestro menú identificados como veganos.':'Explora los platillos preparados sin ingredientes que contengan gluten.'):(diet==='vegetarian'?'Explore our meat-, poultry- and seafood-free selection, including dishes with dairy and eggs.':diet==='vegan'?'Explore the dishes identified as vegan in our menu.':'Explore dishes prepared without gluten-containing ingredients.');
  const detail=es?'Cocina india artesanal en Versalles, Puerto Vallarta.':'Handmade, artisanal Indian cuisine in Versalles, Puerto Vallarta.';
  const heading=title+' | '+(es?'Propósito PV, Puerto Vallarta':'Purpose PV, Puerto Vallarta');
  const description=intro+' '+detail;
  const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  src=src.replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(heading)+'</title>')
    .replace(/(<meta name="description" content=")[^"]*"/,'$1'+esc(description)+'"')
    .replace(/(<meta property="og:title" content=")[^"]*"/,'$1'+esc(heading)+'"')
    .replace(/(<meta property="og:description" content=")[^"]*"/,'$1'+esc(description)+'"')
    .replace(/(<meta property="og:url" content=")[^"]*"/,'$1'+url+'"')
    .replace(/<link rel="canonical"[^>]*><link rel="alternate" hreflang="en"[^>]*><link rel="alternate" hreflang="es"[^>]*><link rel="alternate" hreflang="x-default"[^>]*>/,
      '<link rel="canonical" href="'+url+'"><link rel="alternate" hreflang="en" href="https://purposepv.com'+base('en',diet)+'"><link rel="alternate" hreflang="es" href="https://purposepv.com'+base('es',diet)+'"><link rel="alternate" hreflang="x-default" href="https://purposepv.com'+base('en',diet)+'">');
  src=src.replace(/<h1>[\s\S]*?(?=<section class="menu-section">)/,'<h1>'+title+'</h1>'+nav(lang,diet)+'<p class="intro">'+intro+'</p><p class="note">'+notice+'</p>');
  src=src.replace(/<div class="actions">[\s\S]*?<\/div>/,'<div class="actions"><a class="button" href="'+base(lang,'complete')+'">'+labels[lang][0]+'</a><a class="button" href="'+base(es?'en':'es',diet)+'">'+(es?'View in English':'Ver en español')+'</a><a class="button" href="'+(es?'/bebidas.html':'/drinks.html')+'">'+(es?'Menú de bebidas':'Drinks Menu')+'</a></div>');
  const newSchema={...schema,'@id':url+'#menu',name:title+' – Purpose PV',url,description,hasMenuSection:newSections};
  src=src.replace(schemaRe,()=>'<script type="application/ld+json">'+JSON.stringify(newSchema)+'</script>');
  return src;
}
if(typeof module!=='undefined')module.exports={nav,addMasterNav,addHomeNav,generate,base};
if(typeof require!=='undefined'&&require.main===module){
 const fs=require('node:fs');for(const lang of ['en','es']){const master=fs.readFileSync(lang==='es'?'menu-es.html':'menu.html','utf8');for(const diet of dietKeys.slice(1)){fs.writeFileSync(base(lang,diet).slice(1)+'.html',generate(master,lang,diet));}}
}
