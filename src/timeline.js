// One clock controls scene, animation, and ink progression.
export function graphemes(text) {
  const normalized=text.normalize('NFC');
  if (typeof Intl.Segmenter==='function') return [...new Intl.Segmenter('vi',{granularity:'grapheme'}).segment(normalized)].map(s=>s.segment);
  // Vietnamese NFC plus combining-mark fallback for older browsers.
  return normalized.match(/\P{Mark}\p{Mark}*|\p{Mark}+/gu)||[];
}
export function readingTime(text,timing){return Math.ceil(text.trim().split(/\s+/).filter(Boolean).length*60/timing.readingWpm);}
export function createInkPlan(paragraphs,timing){
  let time=1.1;
  const rows=paragraphs.map(text=>{
    const units=graphemes(text),start=time;
    const times=units.map(unit=>{time+=1/timing.letterCharsPerSecond; if(/[.!?…]/u.test(unit))time+=.24;else if(/[,;:]/u.test(unit))time+=.10;return time;});
    const end=time; time+=timing.letterParagraphPause;
    return {units,times,start,end};
  });
  return {rows,signatureAt:time,duration:Math.max(time+timing.letterHold,readingTime(paragraphs.join(' '),timing)+timing.letterHold)};
}
export function createTimeline(config,photos){
  const t=config.timing,ink=createInkPlan(config.letterParagraphs,t);
  const list=[{kind:'unlock',duration:t.unlock,volume:.48},{kind:'intro',duration:t.intro,volume:.65},{kind:'memoryIntro',duration:t.memoryIntro,volume:.58},
    ...photos.map((photo,index)=>({kind:'photo',photo,index,duration:t.photo,volume:.56})),
    ...config.storyMoments.map((moment,index)=>({kind:'journey',moment,index,duration:t.journey,volume:.58})),
    {kind:'cake',duration:t.cake,volume:.76},{kind:'quiet',duration:t.quiet,volume:.32},{kind:'envelope',duration:t.envelope,volume:.29},
    {kind:'letter',ink,duration:ink.duration,volume:.27},{kind:'ending',duration:Infinity,volume:0}];
  let start=0;return list.map((scene,index)=>{const result={...scene,start,indexInFilm:index};start+=scene.duration;return result;});
}
export function locate(timeline,elapsed){return timeline.findLast(s=>s.start<=elapsed)??timeline[0];}
export class FilmClock{elapsed=0;last=null;playing=false;play(now){this.last=now;this.playing=true;}pause(){this.playing=false;this.last=null;}reset(){this.pause();this.elapsed=0;}tick(now){if(this.playing){this.elapsed+=Math.max(0,now-this.last)/1000;this.last=now;}return this.elapsed;}}
// The earliest unacknowledged checkpoint wins, even after a large frame jump.
export function interactionBoundary(timeline,elapsed,completed){
 for(const s of timeline){if(!['cake','envelope','letter'].includes(s.kind)||completed.has(s.kind))continue;
 const at=s.start+(s.kind==='letter'?s.ink.signatureAt:1.2);
 if(elapsed>=at)return {kind:s.kind,at};
 }
 return null;
}
