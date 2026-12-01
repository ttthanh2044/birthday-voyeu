import {siteConfig as config} from './config/site.js';
import {createTimeline,locate,FilmClock,interactionBoundary} from './timeline.js';
import {gateMarkup,sceneMarkup,esc} from './scenes.js';
import {Soundtrack} from './audio.js';
import {applyTypography,preloadTypography} from './typography.js';
import {transitionFrame} from './motion.js';
const stage=document.querySelector('#stage'),controls=document.querySelector('#controls');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),sound=new Soundtrack(config.assets),clock=new FilmClock();
let photos=config.assets.photos,timeline=createTimeline(config,photos),current=null,running=false,started=false,ended=false,waiting=null,raf=0,lastFrame=0,outgoing=null,animations=[],autoPaused=false,follow=true,signatureShown=false;
document.documentElement.style.setProperty('--illustration-atlas',`url("${new URL(config.assets.illustrations.atlas,document.baseURI).href}")`);
const completed=new Set();
const icons={pause:'M8 5v14M16 5v14',play:'m8 5 12 7-12 7z',sound:'M3 9h4l5-4v14l-5-4H3zM16 8q5 4 0 8',mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',replay:'M4 11a8 8 0 1 1 2 7M4 5v6h6'};
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[n]}"/></svg>`;
const ready=Promise.all([preloadTypography(),...photos.map(p=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(true);im.onerror=()=>resolve(false);im.src=p.src;}))]);
function drawControls(){controls.innerHTML=`<button id="pause" aria-label="Tạm dừng">${icon('pause')}</button><button id="sound" aria-label="Tắt âm thanh">${icon('sound')}</button><div id="progress" role="progressbar" aria-label="Hành trình" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><button id="replay" aria-label="Xem lại">${icon('replay')}</button>`;controls.hidden=false;controls.querySelector('#pause').onclick=()=>{autoPaused=false;running?pause():resume()};controls.querySelector('#sound').onclick=()=>{sound.toggle();updateControls()};controls.querySelector('#replay').onclick=replay;updateControls();}
function updateControls(){if(controls.hidden)return;const p=controls.querySelector('#pause'),s=controls.querySelector('#sound');p.hidden=ended||!!waiting;p.innerHTML=icon(running?'pause':'play');p.setAttribute('aria-label',running?'Tạm dừng':'Tiếp tục');s.innerHTML=icon(sound.enabled?'sound':'mute');s.setAttribute('aria-label',sound.enabled?'Tắt âm thanh':'Bật âm thanh');s.setAttribute('aria-pressed',String(!sound.enabled));document.body.classList.toggle('paused',!running&&!waiting);}
function capture(){animations=stage.firstElementChild.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity);for(const a of animations){a.pause();a.currentTime=0;}}
function mount(s){const old=stage.firstElementChild;outgoing?.remove();outgoing=null;const adjacent=current&&s.indexInFilm===current.indexInFilm+1&&!reduced.matches;
 if(adjacent&&old){outgoing=old;old.classList.add('outgoing-scene');old.inert=true;old.setAttribute('aria-hidden','true')}else stage.replaceChildren();
 current=s;stage.insertAdjacentHTML('afterbegin',sceneMarkup(s,config,photos));const root=stage.firstElementChild;applyTypography(root,config);if(matchMedia('(pointer:fine)').matches&&!reduced.matches){root.addEventListener('pointermove',e=>{root.style.setProperty('--px',String((e.clientX/innerWidth-.5)*2));root.style.setProperty('--py',String((e.clientY/innerHeight-.5)*2));});}
 root.querySelectorAll('img').forEach(im=>im.addEventListener('error',()=>{im.alt='Ảnh chưa tải được. Vợ thử tải lại trang nhé.'},{once:true}));follow=true;signatureShown=false;
 root.querySelector('.envelope-trigger')?.addEventListener('click',()=>release('envelope'));
 root.querySelector('.candle-trigger')?.addEventListener('click',()=>release('cake'));
 root.querySelector('.photo-inspect')?.addEventListener('click',openPhoto);
 let noteWasPlaying=false;
 root.querySelector('.note-toggle')?.addEventListener('click',e=>{const n=root.querySelector('.hidden-note'),show=n.hidden;n.hidden=!show;e.currentTarget.setAttribute('aria-expanded',String(show));if(show){noteWasPlaying=running;sound.cue('note');pause();e.currentTarget.textContent='Đóng lời nhắn';}else{e.currentTarget.textContent='Đọc lời nhắn';if(noteWasPlaying)resume();} });
 root.querySelector('.show-letter')?.addEventListener('click',()=>{clock.elapsed=s.start+s.ink.signatureAt;render();hold('letter');});
 root.querySelector('.finish-letter')?.addEventListener('click',()=>release('letter'));
 const scroll=root.querySelector('.letter-scroll');
 if(scroll){
  const followButton=root.querySelector('.follow-ink');
  const stopFollowing=()=>{if(signatureShown)return;follow=false;followButton.hidden=false;};
  scroll.addEventListener('wheel',stopFollowing,{passive:true});
  scroll.addEventListener('touchmove',stopFollowing,{passive:true});
  scroll.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))stopFollowing();});
  followButton.addEventListener('click',()=>{follow=true;followButton.hidden=true;drawInk(s,clock.elapsed-s.start,true);});
 }
 root.querySelector('.reread')?.addEventListener('click',readAgain);root.querySelector('.replay-story')?.addEventListener('click',replay);
 if(s.kind==='envelope'&&completed.has('envelope'))root.classList.add('is-open');if(s.kind==='cake'&&completed.has('cake'))setBlown(root);capture();sound.cue(s.kind);
}
function hold(kind){
 waiting=kind;running=false;clock.pause();cancelAnimationFrame(raf);
 if(kind==='cake')stage.querySelector('.candle-trigger').disabled=false;
 updateControls();
}
function setBlown(root){
 root.classList.add('is-blown');
 const button=root.querySelector('.candle-trigger');
 button.disabled=true;
 button.textContent='Đã thổi nến';
}
function release(kind){
 if(waiting!==kind)return;
 completed.add(kind);waiting=null;sound.prime();
 if(kind==='letter'){
  clock.elapsed=timeline.at(-1).start;render();
 }else{
  const root=stage.firstElementChild;
  if(kind==='cake')setBlown(root);
  else{
   root.classList.add('is-open');
   root.querySelector('.envelope-trigger').disabled=true;
   root.querySelector('.open-hint').textContent='Đang mở thư…';
  }
  capture();clock.elapsed=current.start;
  sound.cue(kind==='cake'?'blow':kind);
 }
 resume();
}
function drawInk(s,local,snap=false){
 const root=stage.firstElementChild;
 const rows=root.querySelectorAll('.letter-paragraph'),scroll=root.querySelector('.letter-scroll');
 let latest=null;
 for(let i=0;i<s.ink.rows.length;i++){
  const row=s.ink.rows[i];
  let count=0;
  while(count<row.times.length&&row.times[count]<=local)count++;
  const value=row.units.slice(0,count).join('');
  if(rows[i].textContent!==value)rows[i].textContent=value;
  if(value.trimEnd())latest=rows[i].firstChild;
 }

 if(clock.elapsed>=s.start+s.ink.signatureAt&&!signatureShown){
  signatureShown=true;
  root.querySelector('.paper-footer').classList.add('signed');
  root.querySelector('.finish-letter').hidden=false;
  root.querySelector('.show-letter').hidden=true;
  root.querySelector('.reading-status').textContent='Em có thể đọc lại trước khi gấp thư.';
  root.querySelector('.follow-ink').hidden=true;
  if(follow)scroll.scrollTo({top:scroll.scrollHeight,behavior:reduced.matches?'instant':'smooth'});
 }
 if(!follow||signatureShown)return;
 if(!latest){if(snap)scroll.scrollTop=0;return;}

 const range=document.createRange();
 range.selectNodeContents(latest);
 range.setEnd(latest,latest.data.trimEnd().length);
 const line=Array.from(range.getClientRects()).at(-1);
 if(!line)return;
 const visibleBottom=line.bottom-scroll.getBoundingClientRect().top;
 const delta=Math.ceil(visibleBottom-scroll.clientHeight*.74);
 if(snap||reduced.matches||visibleBottom>scroll.clientHeight){
  if(snap||delta>0)scroll.scrollTop+=delta;
 }else if(delta>0)scroll.scrollTop+=Math.ceil(delta*.2);
}
function render(dt=0){const boundary=interactionBoundary(timeline,clock.elapsed,completed);if(boundary)clock.elapsed=boundary.at;
 const s=locate(timeline,clock.elapsed);if(current!==s)mount(s);const local=Math.max(0,clock.elapsed-s.start);for(const a of animations)a.currentTime=local*1000;if(s.kind==='letter')drawInk(s,local);
 if(outgoing){const t=local/config.timing.transition;if(t>=1||reduced.matches){outgoing.remove();outgoing=null;Object.assign(stage.firstElementChild.style,{clipPath:'',opacity:'',transform:''})}else{const f=transitionFrame(s,t);Object.assign(stage.firstElementChild.style,f.incoming);Object.assign(outgoing.style,f.outgoing)}}
 sound.update(s.volume,dt);const progress=controls.querySelector('#progress');if(progress){const v=Math.min(1,clock.elapsed/timeline.at(-1).start);progress.firstElementChild.style.transform=`scaleX(${v})`;progress.setAttribute('aria-valuenow',String(Math.round(v*100)))}
 if(boundary)hold(boundary.kind);
 if(s.kind==='ending'&&local>=3){ended=true;pause();sound.pause();updateControls();}
}
function tick(now){if(!running)return;const dt=Math.min(.1,(now-lastFrame)/1000);lastFrame=now;clock.tick(now);render(dt);if(running)raf=requestAnimationFrame(tick);}
function pause(){running=false;clock.pause();cancelAnimationFrame(raf);sound.pause();updateControls();}
function resume(){if(running||ended||waiting)return;running=true;lastFrame=performance.now();clock.play(lastFrame);sound.start();updateControls();raf=requestAnimationFrame(tick);}
function replay(){document.querySelector('.photo-dialog')?.close();document.querySelector('.photo-dialog')?.remove();pause();completed.clear();waiting=null;ended=false;autoPaused=false;clock.reset();sound.reset();current=null;sound.prime();render();resume();}
function readAgain(){pause();ended=false;waiting=null;completed.delete('letter');const s=timeline.find(s=>s.kind==='letter');clock.elapsed=s.start+s.ink.signatureAt;render();}
function openPhoto(){const wasPlaying=running;pause();const d=document.createElement('dialog');d.className='photo-dialog';d.innerHTML=`<button class="primary close-photo">Trở lại album</button><img src="${esc(current.photo.src)}" alt="${esc(current.photo.alt)}"/><p>${esc(current.photo.note)}</p>`;d.querySelector('button').textContent='Trở lại album';document.body.append(d);d.addEventListener('close',()=>{d.remove();if(wasPlaying)resume();},{once:true});d.querySelector('button').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});d.showModal();}
stage.innerHTML=gateMarkup(config);applyTypography(stage.firstElementChild,config);
const input=document.querySelector('#password'),form=document.querySelector('#gate-form');
form.addEventListener('submit',async e=>{e.preventDefault();if(started)return;if(input.value!==config.password){document.querySelector('#gate-error').textContent=config.copy.wrong;input.setAttribute('aria-invalid','true');input.select();if(!reduced.matches)form.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:280});return;}
 started=true;input.blur();sound.prime();form.querySelector('button').textContent='Đang mở quà…';await ready;drawControls();mount(timeline[0]);resume();controls.querySelector('#pause').focus({preventScroll:true});});
input.addEventListener('input',()=>{input.value=input.value.replace(/\D/g,'').slice(0,7);input.removeAttribute('aria-invalid');document.querySelector('#gate-error').textContent='';});
function viewport(){document.documentElement.style.setProperty('--visible-height',`${window.visualViewport?.height||innerHeight}px`);document.body.classList.toggle('keyboard-open',document.activeElement===input&&(window.visualViewport?.height||innerHeight)<innerHeight*.8);}
window.visualViewport?.addEventListener('resize',viewport);input.addEventListener('focus',viewport);input.addEventListener('blur',viewport);viewport();
document.addEventListener('visibilitychange',()=>{if(document.hidden){autoPaused=running;if(running)pause();else sound.pause();}else if(autoPaused){autoPaused=false;resume();}else if(waiting)sound.start();});
window.addEventListener('pagehide',()=>{autoPaused=running;if(running)pause();else sound.pause();});window.addEventListener('pageshow',()=>{if(autoPaused&&!document.hidden){autoPaused=false;resume();}});
reduced.addEventListener('change',()=>{capture();if(current)render();});
// Module exports are used by the local browser regression harness, never exposed on window.
export {clock,render,pause,resume,replay,readAgain,completed,timeline,sound};
