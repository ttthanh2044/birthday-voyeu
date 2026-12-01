import {heart,ribbonAccent,constellation} from './art.js';
export const esc=v=>String(v??'').normalize('NFC').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt=v=>esc(v).replace(/\n/g,'<br>');
const sticker=(name,cls='')=>`<span class="sticker sticker-${name} ${cls}" aria-hidden="true"></span>`;
const copy=(label,title,body)=>`<div class="scene-copy"><p class="kicker">${txt(label)}</p><h1 class="title">${txt(title)}</h1><p class="body">${txt(body)}</p></div>`;
const backdrop=()=>`<div class="ambient" aria-hidden="true"></div><div class="grain" aria-hidden="true"></div><div class="sparkles" aria-hidden="true">${Array.from({length:12},(_,i)=>`<svg viewBox="0 0 20 20" style="--i:${i};left:${(i*37+7)%98}%;top:${(i*23+9)%95}%"><path d="M10 0Q10 10 20 10Q10 10 10 20Q10 10 0 10Q10 10 10 0"/></svg>`).join('')}</div>`;
const photo=(p,cls='')=>`<figure class="polaroid ${cls}"><img src="${esc(p.src)}" alt="${esc(p.alt||'Ảnh của Hồng Yến')}" style="object-position:${esc(p.position)}"/><figcaption>${esc(p.label)}</figcaption></figure>`;

function cakeArt(){
 const candles=[0,1,2].map(i=>`<span class="candle" style="--i:${i}">
  <i class="candle-halo"></i><i class="flame"></i>
  <svg class="smoke" viewBox="0 0 32 52"><path d="M16 51C28 40 4 34 8 24S26 14 20 2"/></svg>
 </span>`).join('');
 const pieces=Array.from({length:30},(_,i)=>{
  const angle=Math.PI*(.07+.86*((i*13)%30)/29);
  const distance=.65+(i%5)*.085;
  const shape=i%6===0?'heart':i%4===0?'star':'ribbon';
  const delay=(.32+(i%6)*.03).toFixed(2),fall=(1.65+(i%7)*.1).toFixed(2);
  return `<i class="confetti-${shape}" style="--x:${(Math.cos(angle)*distance).toFixed(3)};--y:${(-Math.sin(angle)*distance).toFixed(3)};--spin:${(i%2?1:-1)*(150+i*17)}deg;--delay:${delay}s;--fall:${fall}s">${shape==='heart'?heart():''}</i>`;
 }).join('');
 return `<div class="cake-object" aria-hidden="true">
  <div class="birthday-glow"></div>${sticker('cake')}
  <div class="candles">${candles}</div>
  <svg class="candle-breeze" viewBox="0 0 240 86" fill="none">
   <path pathLength="1" d="M5 39C46 19 80 58 130 42S208 14 233 23"/>
   <path pathLength="1" d="M21 58C63 48 85 73 133 59S188 35 225 43"/>
   <path pathLength="1" d="M66 19C102 29 141 27 165 13S206 3 215 10"/>
  </svg>
  <div class="confetti">${pieces}</div>
 </div>`;
}

export function gateMarkup(c){return `<section class="scene gate" data-scene="gate">${backdrop()}<header class="masthead"><span>${esc(c.sender)} · Gửi vợ</span><span>${esc(c.birthdayLabel)}</span></header><div class="gate-layout"><div class="gate-visual">${sticker('gift')}<span class="hand-note">Dành riêng cho em</span>${ribbonAccent()}</div><div class="gate-content"><p class="kicker">${esc(c.copy.gate)}</p><h1 class="title">${txt(c.copy.gateTitle)}</h1><p class="body">${esc(c.copy.gateHint)}</p><form id="gate-form"><label for="password">Mật mã của vợ</label><div class="input-row"><input id="password" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="7" enterkeyhint="go" autocomplete="off" required placeholder="Nhập 7 chữ số" aria-describedby="password-hint gate-error"/><button type="submit">Mở quà ${heart()}</button></div><p id="password-hint" class="hint">${esc(c.copy.passwordHint)}</p><p id="gate-error" role="status" aria-live="polite"></p></form><span class="gate-sign">Từ ${esc(c.sender)}</span></div></div>${sticker('flowers','corner-flower')}</section>`;}
export function sceneMarkup(s,c,photos){let body='',theme=s.kind;
 switch(s.kind){
 case 'unlock':body=`<div class="unlock-art">${sticker('gift')}${ribbonAccent()}</div>${copy(c.copy.unlockLabel,c.copy.unlockTitle,c.copy.unlockText)}`;break;
 case 'intro':body=`<div class="intro-collage">${photos[0]?photo(photos[0],'intro-photo'):''}${sticker('flowers')}${sticker('bears')}</div>${copy(c.birthdayLabel+' · Dành riêng cho em',c.copy.intro,c.copy.introWish)}<span class="margin-note">${esc(c.sender)}</span>`;break;
 case 'memoryIntro':body=`<div class="memory-stack">${photos.slice(0,3).map((p,i)=>photo(p,`card-${i}`)).join('')}${sticker('flowers')}</div>${copy(c.copy.memoryLabel,c.copy.memoryTitle,c.copy.memoryText)}`;break;
 case 'photo':{const p=s.photo,other=photos[(s.index+1)%photos.length];theme+=' photo-'+p.layout;body=`<div class="photo-layout"><div class="photo-cluster"><button class="photo-inspect" aria-label="Phóng to ảnh của vợ">${photo(p,'hero-photo')}</button>${other?photo(other,'companion-photo'):''}${sticker(s.index%2?'flowers':'bears')}<span class="hand-note">Chạm để xem ảnh</span></div><div class="photo-caption"><p class="kicker">${esc(p.label)}</p><h1 class="title">${esc(p.caption)}</h1><button class="note-toggle text-button" aria-expanded="false">Đọc lời nhắn</button><p class="hidden-note" hidden>${esc(p.note)}</p><p class="photo-count">${s.index+1} / ${photos.length}</p></div></div>`;break;}
 case 'journey':body=`<div class="wish-art">${sticker(s.index%2?'flowers':'bears')}${constellation()}</div>${copy(s.moment.date,s.moment.title,s.moment.body)}`;break;
 case 'cake':body=`<div class="cake-layout">${cakeArt()}<div class="cake-copy"><p class="kicker">Điều ước sinh nhật</p><h1 class="title">${esc(c.copy.cakeTitle)}</h1><div class="cake-message" aria-live="polite"><p class="body wish-before">${esc(c.copy.cakeText)}</p><p class="body wish-after">${esc(c.copy.cakeAfter)}</p></div><button class="primary candle-trigger" disabled>Thổi nến</button></div></div>`;break;
 case 'quiet':body=`<div class="quiet-illustration"><img src="${esc(c.assets.illustrations.loving)}" alt=""/>${ribbonAccent()}</div>${copy(c.copy.quietLabel,c.copy.quietTitle,c.copy.quietText)}`;break;
 case 'envelope':body=`<div class="envelope-layout"><div class="envelope-copy"><p class="kicker">Gửi vợ yêu</p><h1 class="title">${txt(c.copy.envelopeTitle)}</h1><p class="body">${esc(c.copy.envelopeText)}</p></div><button class="envelope-trigger" aria-label="Chạm để mở thư"><span class="envelope-art"><span class="envelope-back"></span><span class="envelope-sheet"><span>${esc(c.copy.letterGreeting)}</span><i></i><i></i><i></i></span><span class="envelope-front"></span><span class="envelope-flap"></span><span class="wax">${heart()}</span><span class="envelope-address">${esc(c.copy.envelope)}<br><small>Từ ${esc(c.sender)}</small></span></span><span class="open-hint">Chạm để mở thư</span></button>${sticker('flowers','letter-flowers')}</div>`;break;
 case 'letter':body=`<article class="letter-paper"><div class="paper-top"><p class="kicker">${esc(c.birthdayLabel)} · Gửi vợ yêu</p><button class="text-button show-letter">Đọc ngay toàn bộ</button></div><div class="letter-scroll" tabindex="0" aria-label="Thư gửi vợ"><h1 class="letter-greeting">${esc(c.copy.letterGreeting)}</h1><div class="letter-ink" aria-live="off">${c.letterParagraphs.map(p=>`<p class="letter-row"><span class="ink-spacer" aria-hidden="true">${esc(p)}</span><span class="letter-paragraph"></span></p>`).join('')}</div><div class="paper-footer"><span>${esc(c.copy.signature)}<em>${esc(c.sender)}</em></span><svg class="signature-stroke" viewBox="0 0 200 35" aria-hidden="true"><path d="M5 24Q80 5 190 13Q117 17 120 30" pathLength="1"/></svg></div></div><div class="letter-actions"><span class="reading-status" role="status">Lá thư đang mở ra…</span><button class="text-button follow-ink" hidden>Tiếp tục theo dõi</button><button class="primary finish-letter" hidden>Gấp thư lại</button></div></article>${sticker('flowers','letter-flowers')}`;break;
 case 'ending':body=`<div class="ending-art">${sticker('bears')}${constellation()}</div>${copy(c.copy.endingLabel,c.copy.ending,c.copy.endingText)}<div class="ending-actions"><button class="primary reread">Đọc lại thư</button><button class="text-button replay-story">Xem lại món quà</button></div><span class="end-sign">${esc(c.sender)}</span>`;break;
 }
 return `<section class="scene ${theme}" data-scene="${s.kind}" data-chapter="${s.index??0}">${backdrop()}${body}</section>`;
}
