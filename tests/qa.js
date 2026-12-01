import {clock,render,pause,resume,replay,readAgain,completed,timeline,sound} from '../src/main.js';
import {preloadTypography} from '../src/typography.js';
import {siteConfig as config} from '../src/config/site.js';
const reports=[];const report=()=>parent.postMessage({report:reports.join('\n')},location.origin);const assert=(ok,msg)=>{if(!ok)throw Error(msg);reports.push('PASS '+msg);report();};
const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
const q=s=>document.querySelector(s);
function jump(s,local=2){pause();clock.elapsed=s.start+local;render();}
async function unlock(){if(q('#password')){q('#password').value=config.password;q('#gate-form').requestSubmit();await wait();await document.fonts.ready;await wait();}pause();}
function visibleWithin(selector){const el=q(selector);if(!el)return false;const r=el.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight-60;}
window.addEventListener('error',e=>{reports.push('ERROR '+e.message);report();});
window.addEventListener('unhandledrejection',e=>{reports.push('ERROR '+e.reason);report();});
async function run(){reports.length=0;try{await unlock();replay();pause();await wait();
 await preloadTypography();await document.fonts.ready;
 assert([...document.fonts].length===4&&[...document.fonts].every(f=>f.status==='loaded'),'four local fonts loaded '+JSON.stringify([...document.fonts].map(f=>[f.family,f.status])));
 const atlas=new Image();atlas.src=new URL(config.assets.illustrations.atlas,document.baseURI).href;await atlas.decode();assert(atlas.naturalWidth>0,'illustration atlas decodes');assert(getComputedStyle(q('.sticker')).backgroundImage.includes(atlas.src),'CSS atlas resolves to actual asset URL');
 for(const s of timeline){if(['cake','envelope','letter','ending'].includes(s.kind))break;jump(s,Math.min(2,s.duration-.1));await wait();assert(q('#stage>.scene').dataset.scene===s.kind,`${s.kind} mounted`);if(s.kind==='photo'){assert(q('.hero-photo img').complete&&q('.hero-photo img').naturalWidth>0,`photo ${s.index+1} loaded`);assert(visibleWithin('.photo-caption .title'),'photo caption inside viewport');q('.note-toggle').click();assert(!q('.hidden-note').hidden&&getComputedStyle(q('.hidden-note')).opacity==='1','hidden note visible while paused');q('.photo-inspect').click();assert(q('dialog').open,'photo modal opens');q('.close-photo').click();await wait();assert(!q('dialog'),'photo modal closes');}}
 const cake=timeline.find(s=>s.kind==='cake');jump(cake,10000);assert(q('#stage>.scene').dataset.scene==='cake'&&!q('.is-blown'),'large clock jump stops at candle checkpoint');assert(visibleWithin('.candle-trigger'),'candle action inside viewport');q('.candle-trigger').click();pause();assert(q('.is-blown')&&completed.has('cake'),'candle acknowledgement');
 if(q('.flame').getAnimations().length){
  jump(cake,.35);
  const flames=[...document.querySelectorAll('.flame')];
  assert(getComputedStyle(flames[0]).opacity==='0'&&Number(getComputedStyle(flames[2]).opacity)>0,'candles go out in sequence');
  jump(cake,.85);
  assert([...document.querySelectorAll('.confetti i')].some(piece=>Number(getComputedStyle(piece).opacity)>.5),'confetti follows the candle blow');
 }
 jump(cake,2);await wait();
 const env=timeline.find(s=>s.kind==='envelope');jump(env,10000);assert(q('#stage>.scene').dataset.scene==='envelope'&&!q('.is-open'),'large jump stops at envelope checkpoint');assert(visibleWithin('.open-hint'),'open letter instruction inside viewport');q('.envelope-trigger').click();pause();assert(q('.is-open')&&completed.has('envelope'),'envelope acknowledgement');clock.elapsed=env.start+2.5;render();await wait();
 const letter=timeline.find(s=>s.kind==='letter');jump(letter,4);await wait();assert(q('.letter-paragraph').textContent.length>0,'Vietnamese ink starts');const rowHeight=q('.letter-row').getBoundingClientRect().height,ink=q('.letter-paragraph').textContent;clock.tick(performance.now()+20000);render();assert(q('.letter-paragraph').textContent===ink,'pause freezes ink');jump(letter,15);assert(Math.abs(q('.letter-row').getBoundingClientRect().height-rowHeight)<1,'paragraph height reserved during writing');assert(visibleWithin('.letter-paper'),'paper inside viewport');
 const scroll=q('.letter-scroll'),lastRow=letter.ink.rows.at(-1);
 jump(letter,lastRow.end-.1);
 const writingTop=scroll.scrollTop;
 assert(writingTop>0,'letter follows the writing without a scroll gesture');
 jump(letter,lastRow.end+.1);
 assert(scroll.scrollTop>=writingTop,'paragraph pause keeps the latest line in view');
 scroll.dispatchEvent(new WheelEvent('wheel'));
 scroll.scrollTop=0;render();
 assert(scroll.scrollTop===0&&!q('.follow-ink').hidden,'manual scrolling suspends ink following');
 q('.follow-ink').click();
 assert(scroll.scrollTop>=writingTop&&q('.follow-ink').hidden,'following resumes at the latest written line');
 q('.show-letter').click();assert([...document.querySelectorAll('.letter-paragraph')].map(n=>n.textContent).join('|')===config.letterParagraphs.join('|'),'read-all preserves complete paragraphs');assert(q('.paper-footer').classList.contains('signed'),'Dylan signature revealed');assert(!q('.finish-letter').hidden,'reader explicitly closes letter');q('.finish-letter').click();pause();assert(q('#stage>.scene').dataset.scene==='ending','letter closes to ending');q('.reread').click();assert(q('#stage>.scene').dataset.scene==='letter'&&!q('.finish-letter').hidden,'read-again works');q('.finish-letter').click();pause();q('.replay-story').click();pause();assert(q('#stage>.scene').dataset.scene==='unlock'&&completed.size===0,'replay clears all checkpoints');
 sound.toggle();assert(!sound.enabled,'mute');sound.toggle();assert(sound.enabled,'unmute');sound.pause();
 reports.push(`COMPLETE ${innerWidth}x${innerHeight}: ${reports.length} assertions`);report();
 }catch(e){reports.push('FAIL '+e.message);report();pause();}}
window.addEventListener('message',async e=>{if(e.origin!==location.origin)return;try{if(e.data.action==='run')await run();if(e.data.action==='show'){await unlock();['cake','envelope','letter'].forEach(x=>completed.add(x));const s=timeline.find(x=>x.kind===e.data.kind);jump(s,s.kind==='letter'?s.ink.signatureAt:2);await wait();reports.push('Inspecting '+s.kind);report();}if(e.data.action==='reduce'){let style=q('#reduced-test');if(!style){style=document.createElement('style');style.id='reduced-test';document.head.append(style);}style.textContent=e.data.enabled?'*,*::before,*::after{animation:none!important;transition:none!important}':'';}}catch(error){reports.push('FAIL '+error.message);report();}});
