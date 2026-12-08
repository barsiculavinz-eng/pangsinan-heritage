import fs from 'node:fs/promises';
const endpoint = 'https://commons.wikimedia.org/w/api.php';
async function api(params) {
  const response = await fetch(endpoint + '?' + new URLSearchParams({action:'query',format:'json',...params}), {headers:{'User-Agent':'PangasinanHeritageEducationalWebsite/1.0'}});
  if (!response.ok) throw new Error(`Wikimedia: ${response.status}`);
  return response.json();
}
let all = {}, more = {};
do {
  const data = await api({generator:'categorymembers',gcmtitle:'Category:Hundred_Islands_National_Park',gcmtype:'file',gcmlimit:'100',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'1600',...more});
  for (const [id,p] of Object.entries(data.query?.pages || {})) if(p.imageinfo) all[id]=p;
  more=data.continue;
} while(more);
for(const term of ['"Hundred Islands" "Children"','"Hundred Islands" "Lopez"','"Hundred Islands" "Scout"','"Hundred Islands" "coral"','"Hundred Islands" "snorkeling"','"Hundred Islands" "kayak"']) {
  const d=await api({generator:'search',gsrsearch:term,gsrnamespace:'6',gsrlimit:'12',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'1600'});
  for(const [id,p] of Object.entries(d.query?.pages||{})) if(p.imageinfo) all[id]=p;
}
await fs.mkdir('research',{recursive:true});
await fs.writeFile('research/commons-assets.json',JSON.stringify(all,null,2));
for(const p of Object.values(all)) console.log(p.pageid+' | '+p.title+' | '+(p.imageinfo[0].extmetadata.ImageDescription?.value||'').replace(/<[^>]*>/g,'').slice(0,220));
