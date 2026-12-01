import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {siteConfig as c} from '../src/config/site.js';
const hash=b=>createHash('sha256').update(b).digest('hex');
async function same(a,b){if(hash(await readFile(a))!==hash(await readFile(b)))throw Error(`Build differs: ${a}`)}
async function tree(source,dest){for(const entry of await readdir(source,{withFileTypes:true})){if(entry.isDirectory())await tree(`${source}/${entry.name}`,`${dest}/${entry.name}`);else await same(`${source}/${entry.name}`,`${dest}/${entry.name}`);}}
await same('index.html','dist/index.html');await tree('src','dist/src');await tree('public','dist');
for(const src of [...c.assets.photos.map(p=>p.src),c.assets.originalScore,c.assets.music,...Object.values(c.assets.illustrations)].filter(Boolean)){await readFile('dist/'+src.replace(/^\.\//,''));}
console.log('Production copy and all configured assets verified.');
