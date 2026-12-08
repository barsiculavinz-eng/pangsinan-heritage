import fs from 'node:fs/promises';
const all = JSON.parse(await fs.readFile('research/commons-assets.json','utf8'));
const chosen={hero:91731690,panorama:70229823,governor:68991574,quezon:68991579,cuenco:3904399,pilgrimage:90603023,christ:79547222,marcos:144053812,boats:69383856,wharf:90985563,heritage:39278870,seagrass:144053807,terns:105221251,view:90575237,shore:144053797,beach:144053801,water:144053802,hopping:144053808,cove:144053810,landscape:79839090};
await fs.mkdir('public/assets/images',{recursive:true});
await fs.mkdir('research/photos',{recursive:true});
const assets={};
for(const [key,id] of Object.entries(chosen)) {
 const p=all[id], i=p.imageinfo[0], m=i.extmetadata;
 const response=await fetch(i.thumburl || i.url);
 if(!response.ok)throw new Error(`${key}: ${response.status}`);
 await fs.writeFile(`research/photos/${key}.jpg`,Buffer.from(await response.arrayBuffer()));
 assets[key]={file:`assets/images/${key}.webp`,title:p.title.replace('File:',''),author:(m.Artist?.value||'').replace(/<[^>]*>/g,''),license:m.LicenseShortName?.value,licenseUrl:m.LicenseUrl?.value,source:i.descriptionurl,description:(m.ImageDescription?.value||'').replace(/<[^>]*>/g,''),original:i.url};
 console.log(`Downloaded ${key}`);
}
await fs.mkdir('src',{recursive:true});
await fs.writeFile('src/photos.json',JSON.stringify(assets,null,2));
for(const n of ['01','02']){
 const r=await fetch(`https://www.thehundredislands.ph/res/images/others/guiderate_sept2026_${n}.jpeg`);
 await fs.writeFile(`research/rates-${n}.jpg`,Buffer.from(await r.arrayBuffer()));
}
