// Overlapping live layers replace the former opaque inter-scene veil. The film clock owns progress.
export function transitionFrame(scene,ratio){
 const t=Math.max(0,Math.min(1,ratio)),p=t*t*(3-2*t),q=1-p;
 const style={clipPath:'none',opacity:'1',transform:'none'},old={opacity:'1',transform:'none'};
 switch(scene.kind){
  case 'intro':style.clipPath=`circle(${p*125}% at 28% 48%)`;old.transform=`translateX(${-3*p}%)`;break;
  case 'memoryIntro':style.clipPath=`inset(${q*46}% ${q*6}% ${q*46}% ${q*6}% round ${q*36}px)`;old.transform=`scale(${1-.045*p})`;break;
  case 'photo':{const reverse=['editorial','intimate','duo'].includes(scene.photo?.layout);style.clipPath=reverse?`inset(0 0 0 ${q*100}%)`:`inset(0 ${q*100}% 0 0)`;old.transform=`translateX(${(reverse?1:-1)*p*5}%)`;break;}
  case 'journey':style.clipPath=`polygon(0 0,${Math.min(100,p*130)}% 0,${Math.max(0,p*130-30)}% 100%,0 100%)`;old.transform=`translateY(${-2*p}%)`;break;
  case 'cake':style.clipPath=`circle(${p*130}% at 50% 88%)`;old.transform=`scale(${1-.035*p})`;break;
  case 'letter':style.clipPath=`inset(${q*50}% ${q*5}% ${q*50}% ${q*5}% round ${q*16}px)`;break;
  case 'ending':style.clipPath=`circle(${p*130}% at 50% 45%)`;break;
  default:style.opacity=String(p);old.opacity=String(1-.25*p);break;
 }
 if(t===1){style.clipPath='none';style.opacity='1';style.transform='none';}
 return {incoming:style,outgoing:old};
}
