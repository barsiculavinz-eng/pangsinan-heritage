import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {layout} from '../src/components.mjs';
import {islands} from '../src/data.mjs';
import * as pages from '../src/pages.mjs';
const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
process.chdir(root);
await fs.mkdir('dist',{recursive:true});
await fs.cp('public','dist',{recursive:true});
await fs.mkdir('dist/assets/fonts',{recursive:true});
for(const family of ['dm-sans','cormorant-garamond']) {
 const files=family==='dm-sans'?['400-normal','500-normal','600-normal']:['500-normal','500-italic'];
 for(const weight of files){const file=`${family}-latin-${weight}.woff2`;await fs.copyFile(`node_modules/@fontsource/${family}/files/${file}`,`dist/assets/fonts/${file}`);}
 await fs.copyFile(`node_modules/@fontsource/${family}/LICENSE`,`dist/assets/fonts/OFL-${family}.txt`);
}
await fs.mkdir('dist/assets/vendor',{recursive:true});
for(const f of ['leaflet.js','leaflet.css','leaflet.js.map'])await fs.copyFile(`node_modules/leaflet/dist/${f}`,`dist/assets/vendor/${f}`);
await fs.cp('node_modules/leaflet/dist/images','dist/assets/vendor/images',{recursive:true});
await fs.copyFile('node_modules/leaflet/LICENSE','dist/assets/vendor/LEAFLET-LICENSE.txt');
const routes=[
 ['index.html','Hundred Islands National Park','Discover the beauty, history and living heritage of Hundred Islands National Park in Alaminos City, Pangasinan.',pages.home,'index.html'],
 ['history.html','The history of Hundred Islands','Explore the geological origins and documented historical milestones of Hundred Islands National Park.',pages.history,'history.html'],
 ['islands.html','Explore the islands','Search nine destination profiles, from Governor’s Island and Quezon Island to Cuenco Cave and the park’s marine viewing areas.',pages.explore,'islands.html'],
 ['activities.html','Activities & experiences','Discover ten Hundred Islands experiences with locations, safety reminders and source links.',pages.activityPage,'activities.html'],
 ['gallery.html','A Hundred Islands photo journal','Browse authentic, openly licensed photographs of the islands, landscapes, marine life and cultural heritage.',pages.galleryPage,'gallery.html'],
 ['visitor-guide.html','Plan your Hundred Islands visit','Plan your visit with official September 2026 fees, Lucap Wharf directions, registration guidance, a map and verified tourism contacts.',pages.guide,'visitor-guide.html'],
 ['conservation.html','Travel responsibly','Help protect the coral, limestone, wildlife and living marine heritage of Hundred Islands National Park.',pages.conservation,''],
 ['about.html','About Pangasinan Heritage','Meet the purpose of this independent educational guide to the natural and cultural heritage of Hundred Islands.',pages.about,'about.html'],
 ['credits.html','References & photo credits','Find research sources, photographer credits, original images and reuse licenses for Pangasinan Heritage.',pages.creditsPage,''],
 ['privacy.html','Privacy policy','Learn how this static educational website handles browser interactions, optional maps and external links.',pages.privacy,''],
 ['404.html','Page not found','Find your way back to the islands with Pangasinan Heritage.',pages.notFound,''],
 ...islands.map(i=>[`${i.id}.html`,i.name,i.short,()=>pages.islandPage(i),'islands.html'])
];
for(const [file,title,description,render,active]of routes){await fs.writeFile(`dist/${file}`,layout({title,description,body:render(),active,page:file.replace('.html',''),map:file==='visitor-guide.html'}));}
await fs.writeFile('dist/robots.txt','User-agent: *\nAllow: /\n');
const origin=process.env.SITE_URL?.replace(/\/$/,'');
if(origin){
 const parsed=new URL(origin);if(!['https:','http:'].includes(parsed.protocol))throw new Error('SITE_URL must be an HTTP(S) URL');
 await fs.writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.filter(r=>r[0]!=='404.html').map(r=>`<url><loc>${origin}/${r[0]==='index.html'?'':r[0]}</loc></url>`).join('')}</urlset>`);
 await fs.appendFile('dist/robots.txt',`Sitemap: ${origin}/sitemap.xml\n`);
 for(const [file]of routes){let html=await fs.readFile(`dist/${file}`,'utf8');const url=`${origin}/${file==='index.html'?'':file}`;html=html.replace('</head>',`<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:image" content="${origin}/assets/images/view.webp"></head>`);await fs.writeFile(`dist/${file}`,html);}
}else{await fs.rm('dist/sitemap.xml',{force:true});}
console.log(`Built ${routes.length} static HTML pages in ${path.join(root,'dist')}`);
