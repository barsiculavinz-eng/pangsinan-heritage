import fs from 'node:fs/promises';
import sharp from 'sharp';
const files=(await fs.readdir('research/photos')).filter(f=>f.endsWith('.jpg'));
const thumbs=[];
await fs.mkdir('public/assets/images',{recursive:true});
for (const [i,f] of files.entries()) {
 const key=f.replace('.jpg','');
 await sharp('research/photos/'+f).rotate().resize({width:1600,withoutEnlargement:true}).webp({quality:82}).toFile(`public/assets/images/${key}.webp`);
 await sharp('research/photos/'+f).rotate().resize({width:640,withoutEnlargement:true}).webp({quality:78}).toFile(`public/assets/images/${key}-sm.webp`);
 const input=await sharp('research/photos/'+f).resize(280,180,{fit:'cover'}).extend({bottom:28,background:'#fff'}).composite([{input:Buffer.from(`<svg width="280" height="28"><text x="8" y="19" font-size="16">${key}</text></svg>`),top:180,left:0}]).png().toBuffer();
 thumbs.push({input,left:(i%4)*280,top:Math.floor(i/4)*208});
}
await sharp({create:{width:1120,height:Math.ceil(files.length/4)*208,channels:3,background:'#fff'}}).composite(thumbs).jpeg().toFile('research/contact-sheet.jpg');
console.log(`Optimized ${files.length} photographs in two sizes.`);
