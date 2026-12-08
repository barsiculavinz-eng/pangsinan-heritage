import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['scripts/serve.mjs'],{stdio:'pipe',windowsHide:true});
await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject);});
let browser;
try {
 browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined)});
 const page=await browser.newPage({reducedMotion:'reduce'});
 const checks=[];
 for(const width of [320,768,1024,1280]){
  await page.setViewportSize({width,height:900});
  for(const file of ['index.html','islands.html','visitor-guide.html','gallery.html']){
   await page.goto(`http://127.0.0.1:4173/${file}`);
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${file} at ${width}px`);
   checks.push({page:file,width,overflow:false});
  }
 }
 await page.setViewportSize({width:1440,height:1000});await page.goto('http://127.0.0.1:4173');await page.screenshot({path:'test-results/home-preview.png'});
 await fs.writeFile('test-results/viewport-report.json',JSON.stringify(checks,null,2));
 console.log(`PASS ${checks.length} narrow-phone, tablet and intermediate-desktop layout checks.`);
}finally{await browser?.close();server.kill();}
