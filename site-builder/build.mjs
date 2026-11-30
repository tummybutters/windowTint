import {projectData,projectCards,generateProjects} from './projects.mjs';
import {generateOwnerGuide,ownerGuideCard} from './owner-guides.mjs';
import {renderFilmSection} from './project-film.mjs';
import {renderApprovedPage} from './approved-pages.mjs';
import {withPortfolioPhoto} from './photo-selection.mjs';
import {attachCityContext} from './city-context.mjs';
import {imageTag} from './media.mjs';
import {renderInner,renderDirectory,sharedNextStep} from './page-layouts.mjs';
import {instagramSection} from './social.mjs';
import {attachInternalLinks} from './internal-links.mjs';
import {applyOrganicSearch,proofStats,questionsSection} from './organic-search.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {origin, escape as e, divisions, button, shell, offer, reviews, servicePanels, card, quotePanel} from './components.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const pages=JSON.parse(read(process.env.OBSIDIAN_LAYOUT_DATA || 'content/pages.json')).map(withPortfolioPhoto);
attachInternalLinks(pages,['shared','auto','home','commercial'].flatMap(division=>JSON.parse(read(`content/internal-links-${division}.json`))));
attachCityContext(pages,JSON.parse(read('content/city-context.json')));
applyOrganicSearch(pages);
const reviewData=JSON.parse(read('content/reviews.json'));
const byPath=new Map(pages.map(page=>[page.path,page]));
const destination=p=>'/generated/'+(p==='/'?'index':p.slice(1))+'.html';
const write=(file,contents)=>{
  fs.mkdirSync(path.dirname(path.join(root,file)),{recursive:true});
  fs.writeFileSync(path.join(root,file),contents);
};
if(pages.length!==150 || byPath.size!==150) throw new Error('Expected 150 unique page entries');

function linkedPages(title,selected) {
  if(!selected.length)return '';
  return `<section class="section container"><div class="section-heading"><h2>${e(title)}</h2></div><div class="card-grid">${selected.map(card).join('')}</div></section>`;
}
function home(page) {
  return `<section class="hero hero--home container"><div class="hero-heading"><div><p class="eyebrow">Obsidian Autoworks · We come to you</p><h1>Mobile Window Tinting<br><em>Orange County.</em></h1></div><div><p>${e(page.intro)}</p><p>Window film for homes and businesses, too.</p>${button('Explore the free upgrade','/driveway-package')}</div></div>${proofStats(page)}${servicePanels()}</section>${offer()}${renderFilmSection('/')}${reviews(reviewData)}<section class="section container split"><div><p class="eyebrow">Made for life in the sun</p><h2>Keep the light.<br>Make it yours.</h2><p>From the morning commute to the afternoon sun in your living room, choose film around the way you use your space.</p>${button('Explore home film','/architectural-window-film',true)}</div>${imageTag("/gallery/tintwiz-20261111/living-room-glass.webp","Living-room sliding glass door opening onto a patio")}</section>${linkedPages('A little guidance goes a long way',Object.keys(divisions).map(division=>pages.find(p=>p.type==='guide'&&p.division===division)).filter(Boolean))}${instagramSection()}${questionsSection(page)}${quotePanel('auto')}`;
}
function gallery() {
  const entries=JSON.parse(read('content/gallery.json'));
  return `<section class="section container" id="gallery-work" data-gallery><div class="gallery-filters" role="group" aria-label="Filter gallery">${[['all','All work'],['auto','Auto'],['home','Homes'],['commercial','Commercial']].map(([value,label])=>`<button data-gallery-filter="${value}" aria-pressed="${value==='all'}">${label}</button>`).join('')}</div><p data-gallery-count aria-live="polite">${entries.length} collections</p><div class="gallery-grid">${entries.map(entry=>`<figure class="gallery-item" data-gallery-category="${entry.division}"><a href="${entry.images[0].src}" data-lightbox data-caption="${e(entry.title)}">${imageTag(entry.images[0].src,entry.images[0].alt,{sizes:'(max-width: 650px) calc(100vw - 40px), 30vw'})}</a><figcaption>${e(entry.title)}</figcaption><div class="gallery-thumbnails">${entry.images.slice(1).map(image=>`<a href="${image.src}" data-lightbox data-caption="${e(entry.title)}">${imageTag(image.src,image.alt,{thumbnail:true})}</a>`).join('')}</div></figure>`).join('')}</div></section>`;
}
function booking(page) {
  const names={auto:'My vehicle',home:'My home',commercial:'My business'};
  return `<section class="container project-picker"><h1>What are we working on?</h1><p>Choose your project to start.</p><div class="project-options">${Object.entries(divisions).map(([key,d])=>`<a class="project-option" href="${d.quote}"><img src="${d.image}" alt="" width="800" height="900"><span>${names[key]}</span><span aria-hidden="true">↗</span></a>`).join('')}</div></section>`;
}

for(const page of pages) {
  page.sections??=[];page.relatedPaths??=[];
  let body;
  const approved=renderApprovedPage(page);
  if(approved)body=approved;
  else if(page.path==='/')body=home(page);
  else if(page.path==='/booking')body=booking(page);
  else if(['/services','/guides','/service-areas'].includes(page.path))body=renderDirectory(page,pages);
  else if(page.path==='/window-tinting-gallery')body=`<section class="hero hero--home container"><p class="eyebrow">The Obsidian portfolio</p><h1>${e(page.title)}</h1><p>${e(page.intro)}</p></section>`+renderFilmSection(page.path)+projectCards(projectData(root))+gallery()+sharedNextStep(page);
  else body=renderInner(page,pages,reviewData);

  if(['/guides','/window-tinting-gallery'].includes(page.path))body+=ownerGuideCard();
  const cityProjects=page.division==='auto'&&page.path.endsWith('-window-tinting')?projectData(root).filter(j=>page.path==='/'+j.city.toLowerCase().replaceAll(' ','-')+'-window-tinting'):[];
  if(cityProjects.length){const cards=projectCards(cityProjects,'Projects in '+cityProjects[0].city);body=body.includes('<!--city-projects-->')?body.replace('<!--city-projects-->',cards):body+cards}
  body=body.replace('<!--city-projects-->','');
  const projectAssets=cityProjects.length||page.path==='/window-tinting-gallery'?'<link rel="stylesheet" href="/assets/site/projects.css">':'';
  const filmAssets=body.includes('class="section container project-film"')?'<link rel="stylesheet" href="/assets/media/project-video.css?v=20261115"><script defer src="/assets/media/project-film.js?v=20261115"></script>':'';
  write(destination(page.path).slice(1),shell(page,body,(approved?'<link rel="stylesheet" href="/assets/site/service-design.css"><script defer src="/assets/site/service-design.js"></script>':'')+filmAssets+projectAssets));
}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.filter(p=>!p.canonical||p.canonical===p.path).map(p=>`  <url><loc>${origin}${e(p.path)}</loc></url>`).join('\n')+'\n</urlset>\n');
write('content/build-manifest.json',JSON.stringify(pages.map(p=>({path:p.path,file:destination(p.path),title:p.title,division:p.division,type:p.type})),null,2));
console.log(`Rendered ${pages.length} pages with shared templates, metadata, navigation and sitemap.`);

const guide=generateOwnerGuide(root);
const sm=read('sitemap.xml').replace('</urlset>',`  <url><loc>${origin}${guide.path}</loc></url>\n</urlset>`);write('sitemap.xml',sm);
const bm=JSON.parse(read('content/build-manifest.json'));bm.push(guide);write('content/build-manifest.json',JSON.stringify(bm,null,2));

generateProjects(root);

const {offerPage,renderOffers}=await import('./auto-offers.mjs');
write('generated/ceramic-tint-packages.html',renderOffers());
const offerManifest=JSON.parse(read('content/build-manifest.json'));
const {paidDestination,...offerEntry}=offerPage;
offerManifest.push({...offerEntry,file:destination(offerPage.path)});
write('content/build-manifest.json',JSON.stringify(offerManifest,null,2));
write('sitemap.xml',read('sitemap.xml').replace('</urlset>',`  <url><loc>${origin}${offerPage.path}</loc></url>\n</urlset>`));
