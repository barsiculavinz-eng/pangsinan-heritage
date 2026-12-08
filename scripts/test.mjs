import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:4173';
const report={pages:[],interactions:[],accessibility:[],errors:[],screenshots:[]};
await fs.mkdir('test-results',{recursive:true});
let server,browser;
try{
 let running=false;try{running=(await fetch(base)).ok;}catch{}
 if(!running){server=spawn(process.execPath,['scripts/serve.mjs'],{stdio:'pipe',windowsHide:true});await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject);server.once('exit',code=>{if(code)reject(new Error(`Server exited: ${code}`))});});}
 let executablePath=process.env.BROWSER_PATH;
 if(!executablePath&&process.platform==='win32')for(const p of ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']){try{await fs.access(p);executablePath=p;break;}catch{}}
 browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await context.newPage();
 page.on('pageerror',e=>report.errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
 const files=(await fs.readdir('dist')).filter(f=>f.endsWith('.html'));
 const content=new Map(await Promise.all(files.map(async f=>[f,await fs.readFile(`dist/${f}`,'utf8')])));
 for(const file of files){
  const response=await page.goto(`${base}/${file}`,{waitUntil:'load'});assert.equal(response.status(),200,file);
  await page.evaluate(async()=>{await document.fonts.ready;const images=[...document.images];await Promise.all(images.filter(i=>i.getAttribute('src')).map(i=>{i.loading='eager';return i.decode().catch(()=>{});}));});
  assert.equal(await page.locator('h1').count(),1,`${file}: one h1`);
  const broken=await page.locator('img[src]').evaluateAll(images=>images.filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.getAttribute('src')));assert.deepEqual(broken,[],`${file}: images`);
  const desktopOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(desktopOverflow,false,`${file}: desktop overflow`);
  const links=await page.locator('a[href]').evaluateAll(a=>a.map(n=>n.getAttribute('href')));
  for(const href of links){if(/^(https?:|mailto:|tel:)/.test(href))continue;const u=new URL(href,`${base}/${file}`);const relative=decodeURIComponent(u.pathname.slice(1)||'index.html');await fs.access(path.join('dist',relative));if(u.hash&&relative.endsWith('.html'))assert.ok(content.get(relative)?.includes(`id="${decodeURIComponent(u.hash.slice(1))}"`),`${file}: broken anchor ${href}`);}
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${file}: mobile overflow`);
  if(['index.html','islands.html','gallery.html','visitor-guide.html','governors-island.html','activities.html'].includes(file)){
   const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
   report.accessibility.push({page:file,violations:result.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
  }
  if(file==='index.html'){await page.screenshot({path:'test-results/home-mobile.png',fullPage:true});report.screenshots.push('home-mobile.png');}
  await page.setViewportSize({width:1440,height:1000});
  if(['index.html','islands.html','visitor-guide.html','gallery.html'].includes(file)){await page.screenshot({path:`test-results/${file.replace('.html','')}-desktop.png`,fullPage:true});}
  report.pages.push({file,images:'pass',links:'pass',desktop:'pass',mobile:'pass'});
  console.log(`PASS ${file}: links, images, desktop and mobile layout`);
 }
 await page.goto(`${base}/islands.html`);
 await page.getByRole('searchbox').fill('Governor');assert.equal(await page.locator('[data-island]:visible').count(),1);
 await page.getByRole('searchbox').fill('zz-no-island');assert.equal(await page.locator('#island-empty').isVisible(),true);
 await page.getByRole('button',{name:'Show all places'}).click();assert.equal(await page.locator('[data-island]:visible').count(),9);
 await page.getByRole('button',{name:'Beaches',exact:true}).click();assert.equal(await page.locator('[data-island]:visible').count(),2);
 await page.getByRole('searchbox').fill('children');assert.equal(await page.locator('[data-island]:visible').count(),1);
 await page.getByRole('link',{name:'View details about Children’s Island'}).click();assert.ok(page.url().endsWith('childrens-island.html'));
 report.interactions.push('Island search, category combination, empty state, reset and detail navigation');
 await page.goto(`${base}/gallery.html`);
 await page.getByRole('button',{name:'Marine Life',exact:true}).click();assert.equal(await page.locator('.gallery-item:visible').count(),2);
 const first=page.locator('.gallery-open:visible').first();await first.click();assert.equal(await page.locator('dialog').isVisible(),true);assert.equal(await page.locator('#lightbox-count').innerText(),'1 / 2');
 await page.getByRole('button',{name:'Next photo'}).click();assert.equal(await page.locator('#lightbox-count').innerText(),'2 / 2');
 await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#lightbox-count').innerText(),'1 / 2');
 await page.keyboard.press('ArrowLeft');assert.equal(await page.locator('#lightbox-count').innerText(),'2 / 2');
 await page.keyboard.press('Escape');assert.equal(await page.locator('dialog').isVisible(),false);assert.equal(await first.evaluate(e=>e===document.activeElement),true);
 report.interactions.push('Gallery filters, preview, next/previous, wraparound, Escape and focus restoration');
 await page.goto(`${base}/activities.html`);await page.getByRole('button',{name:'On the water',exact:true}).click();assert.equal(await page.locator('[data-activity-category]:visible').count(),4);await page.locator('summary:visible').first().click();assert.equal(await page.locator('details[open]').count(),1);report.interactions.push('Activity filters and safety disclosure');
 await page.goto(`${base}/visitor-guide.html`);
 await page.locator('#group-size').fill('6');assert.match(await page.locator('#budget-total').innerText(),/3,180/);
 await page.locator('#visit-type').selectOption('overnight');assert.match(await page.locator('#budget-total').innerText(),/5,820/);
 await page.locator('#group-size').fill('0');assert.equal(await page.locator('#budget-error').isVisible(),true);assert.equal(await page.locator('#budget-total').innerText(),'—');
 await page.locator('#group-size').fill('15');assert.match(await page.locator('#budget-total').innerText(),/8,550/);
 await page.locator('#faq summary').first().click();assert.equal(await page.locator('#faq details[open]').count(),1);
 await page.getByRole('button',{name:'Load interactive map'}).click();assert.equal(await page.locator('.leaflet-marker-icon').count(),2);await page.getByRole('button',{name:'Zoom in'}).click();await page.locator('.leaflet-marker-icon').first().click();assert.equal(await page.locator('.leaflet-popup').isVisible(),true);
 report.interactions.push('Estimate boundaries, boat tiers, overnight prices, FAQ and interactive map markers/zoom');
 await page.setViewportSize({width:390,height:844});await page.goto(base);
 const menu=page.locator('.menu-toggle');await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');await menu.click();await page.locator('#main-nav').getByRole('link',{name:'History',exact:true}).click();assert.ok(page.url().endsWith('history.html'));
 await page.evaluate(()=>scrollTo(0,1500));await page.waitForTimeout(100);await page.getByRole('button',{name:'Back to top'}).click();await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>scrollY),0);
 report.interactions.push('Mobile menu, Escape, navigation and back-to-top');
 const noJS=await browser.newContext({javaScriptEnabled:false});const staticPage=await noJS.newPage();await staticPage.goto(base);assert.equal(await staticPage.locator('h1').count(),1);await staticPage.getByRole('link',{name:'Explore islands',exact:true}).first().click();assert.equal(await staticPage.locator('[data-island]').count(),9);await noJS.close();report.interactions.push('Core content and destination links without JavaScript');
 const notFoundResponse=await fetch(`${base}/missing-page.html`);assert.equal(notFoundResponse.status,404);report.interactions.push('HTTP 404 page');
 const violations=report.accessibility.flatMap(p=>p.violations);
 assert.deepEqual(report.errors,[],'No browser errors');
 assert.equal(violations.length,0,`${violations.length} accessibility violations — see test-results/report.json`);
 report.result='PASS';
 console.log(`PASS ${files.length} pages and ${report.interactions.length} interaction groups. No accessibility violations in sampled pages.`);
}catch(error){report.result='FAIL';report.failure=error.stack;console.error(error);process.exitCode=1;}
finally{await fs.writeFile('test-results/report.json',JSON.stringify(report,null,2));await browser?.close();server?.kill();}
