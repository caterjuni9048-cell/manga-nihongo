// ===== 만화 그림 (SVG 코드로 직접 그림) =====
const INK='#1d1d22';
const SK='#ffdcc0';
function eyes(cx,cy,gap,e){
  if(e==='happy') return `<path d="M${cx-gap-6},${cy+2} q6,-8 12,0 M${cx+gap-6},${cy+2} q6,-8 12,0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  if(e==='surp') return `<circle cx="${cx-gap}" cy="${cy}" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${cx+gap}" cy="${cy}" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${cx-gap}" cy="${cy}" r="2.5" fill="${INK}"/><circle cx="${cx+gap}" cy="${cy}" r="2.5" fill="${INK}"/>`;
  if(e==='sad') return `<path d="M${cx-gap-6},${cy-6} l10,4 M${cx+gap+6},${cy-6} l-10,4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="${cx-gap}" cy="${cy+2}" r="4" fill="${INK}"/><circle cx="${cx+gap}" cy="${cy+2}" r="4" fill="${INK}"/>`;
  return `<ellipse cx="${cx-gap}" cy="${cy}" rx="4.5" ry="6" fill="${INK}"/><ellipse cx="${cx+gap}" cy="${cy}" rx="4.5" ry="6" fill="${INK}"/><circle cx="${cx-gap+1.5}" cy="${cy-2}" r="1.6" fill="#fff"/><circle cx="${cx+gap+1.5}" cy="${cy-2}" r="1.6" fill="#fff"/>`;
}
function mouth(cx,cy,e){
  if(e==='happy') return `<path d="M${cx-9},${cy} q9,12 18,0 z" fill="#d9414f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if(e==='surp') return `<ellipse cx="${cx}" cy="${cy+3}" rx="6" ry="8" fill="#7a1f2b" stroke="${INK}" stroke-width="2.5"/>`;
  if(e==='sad') return `<path d="M${cx-7},${cy+5} q7,-7 14,0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `<path d="M${cx-6},${cy} q6,6 12,0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
function blush(cx,cy){return `<ellipse cx="${cx-24}" cy="${cy}" rx="7" ry="4" fill="#ff8a9a" opacity=".55"/><ellipse cx="${cx+24}" cy="${cy}" rx="7" ry="4" fill="#ff8a9a" opacity=".55"/>`}
function human(x,e,o){
  // o: {shirt, hair(svg path fn), extra}
  const hy=212;
  let s=`<g transform="translate(${x},0)">`;
  s+=`<path d="M-48,342 Q-46,268 0,262 Q46,268 48,342 Z" fill="${o.shirt}" stroke="${INK}" stroke-width="3.5"/>`;
  if(o.apron) s+=`<path d="M-26,342 L-24,280 L24,280 L26,342 Z" fill="${o.apron}" stroke="${INK}" stroke-width="3"/>`;
  s+=`<rect x="-9" y="244" width="18" height="22" fill="${SK}" stroke="${INK}" stroke-width="3"/>`;
  if(o.back) s+=o.back;
  s+=`<circle cx="0" cy="${hy}" r="42" fill="${SK}" stroke="${INK}" stroke-width="3.5"/>`;
  s+=o.hair;
  s+=blush(0,hy+14)+eyes(0,hy+2,15,e)+mouth(0,hy+22,e);
  if(o.extra) s+=o.extra;
  if(e==='surp') s+=`<path d="M48,170 l8,-10 M54,182 l12,-4 M40,162 l2,-12" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  if(e==='sad') s+=`<path d="M38,186 q6,10 0,14 q-6,-4 0,-14z" fill="#8fd3ff" stroke="${INK}" stroke-width="2"/>`;
  return s+'</g>';
}
const CH={
  mina:(x,e)=>human(x,e,{shirt:'#ff5a5f',
    back:`<path d="M-46,205 Q-50,250 -38,262 L38,262 Q50,250 46,205 Z" fill="#3b2a22" stroke="${INK}" stroke-width="3"/>`,
    hair:`<path d="M-44,214 Q-46,166 0,166 Q46,166 44,214 Q30,186 8,190 Q-6,178 -14,192 Q-30,188 -44,214Z" fill="#3b2a22" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="178" r="7" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/>`}),
  ken:(x,e)=>human(x,e,{shirt:'#2f6bff',
    hair:`<path d="M-44,206 L-40,176 L-28,184 L-20,162 L-6,178 L6,158 L16,178 L30,164 L32,184 L44,180 L44,206 Q22,186 0,192 Q-22,186 -44,206Z" fill="#17171c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
    extra:`<path d="M-20,272 q20,14 40,0" stroke="#fff" stroke-width="3" fill="none" transform="translate(0,${0})"/>`}),
  clerk:(x,e)=>human(x,e,{shirt:'#ffffff',apron:'#18a058',
    hair:`<path d="M-43,206 Q-44,170 0,168 Q44,170 43,206 Q20,190 0,194 Q-20,190 -43,206Z" fill="#5a3b28" stroke="${INK}" stroke-width="3"/><path d="M-44,186 Q0,150 44,186 L44,178 Q0,140 -44,178Z" fill="#18a058" stroke="${INK}" stroke-width="3"/>`}),
  granny:(x,e)=>human(x,e,{shirt:'#8a5cd6',
    hair:`<circle cx="0" cy="162" r="16" fill="#d9d9de" stroke="${INK}" stroke-width="3"/><path d="M-44,210 Q-46,170 0,170 Q46,170 44,210 Q30,192 0,190 Q-30,192 -44,210Z" fill="#d9d9de" stroke="${INK}" stroke-width="3"/>`,
    extra:`<circle cx="-15" cy="214" r="11" fill="none" stroke="${INK}" stroke-width="2.5"/><circle cx="15" cy="214" r="11" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M-4,214 h8" stroke="${INK}" stroke-width="2.5"/>`}),
  staff:(x,e)=>human(x,e,{shirt:'#23395d',
    hair:`<path d="M-43,206 Q-44,176 0,174 Q44,176 43,206 Q20,194 0,196 Q-20,194 -43,206Z" fill="#2a2a2a" stroke="${INK}" stroke-width="3"/><path d="M-40,184 L-36,160 Q0,148 36,160 L40,184 Z" fill="#23395d" stroke="${INK}" stroke-width="3"/><path d="M-46,186 Q0,176 46,186 L40,194 Q0,186 -40,194Z" fill="#111" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="168" r="5" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>`,
    extra:`<path d="M-6,266 L0,290 L6,266" fill="#ff5a5f" stroke="${INK}" stroke-width="2"/>`}),
  pon:(x,e)=>{
    const hy=262;let s=`<g transform="translate(${x},0)">`;
    s+=`<path d="M38,318 Q86,300 70,250 Q66,240 60,250 Q70,296 34,304Z" fill="#ff9f1c" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
    s+=`<ellipse cx="0" cy="314" rx="44" ry="28" fill="#ff9f1c" stroke="${INK}" stroke-width="3.5"/>`;
    s+=`<path d="M-36,236 L-30,196 L-6,224Z M36,236 L30,196 L6,224Z" fill="#ff9f1c" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
    s+=`<path d="M-30,228 L-28,210 L-16,224Z M30,228 L28,210 L16,224Z" fill="#ffc6c6"/>`;
    s+=`<ellipse cx="0" cy="${hy}" rx="44" ry="38" fill="#ff9f1c" stroke="${INK}" stroke-width="3.5"/>`;
    s+=`<path d="M-14,230 l4,12 M0,226 l0,12 M14,230 l-4,12" stroke="#d9720b" stroke-width="4" stroke-linecap="round"/>`;
    s+=`<ellipse cx="0" cy="${hy+16}" rx="20" ry="13" fill="#fff4e6"/>`;
    s+=eyes(0,hy-2,17,e);
    s+=`<path d="M-3,${hy+8} h6 l-3,4z" fill="${INK}"/>`;
    s+= e==='surp'?`<ellipse cx="0" cy="${hy+20}" rx="5" ry="6" fill="#7a1f2b" stroke="${INK}" stroke-width="2"/>`
       :`<path d="M-9,${hy+14} q4.5,6 9,0 q4.5,6 9,0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    s+=`<path d="M-24,${hy+12} h-26 M-24,${hy+18} l-24,6 M24,${hy+12} h26 M24,${hy+18} l24,6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    if(e==='sad') s+=`<path d="M38,236 q6,10 0,14 q-6,-4 0,-14z" fill="#8fd3ff" stroke="${INK}" stroke-width="2"/>`;
    return s+'</g>';
  }
};
const BG={
  park:()=>`<rect width="400" height="340" fill="#8fd8ff"/><circle cx="350" cy="50" r="26" fill="#ffe14d"/><path d="M0,250 Q120,226 400,246 V340 H0Z" fill="#5ccf6b"/><rect x="28" y="150" width="20" height="110" fill="#8a5a3c" stroke="${INK}" stroke-width="3"/><circle cx="38" cy="130" r="48" fill="#2fae55" stroke="${INK}" stroke-width="3"/><path d="M60,80 q20,-8 40,0 q20,-8 40,0" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>`,
  store:()=>`<rect width="400" height="340" fill="#f4f6fb"/><rect y="0" width="400" height="26" fill="#18a058"/><rect y="26" width="400" height="10" fill="#ff5a5f"/>${[60,110,160].map(y=>`<rect x="0" y="${y}" width="400" height="8" fill="#b9c0cc"/>`+[10,60,110,160,210,260,310,360].map((x,i)=>`<rect x="${x}" y="${y-30}" width="34" height="30" rx="3" fill="${['#ffd23f','#2f6bff','#ff9f1c','#18a058','#ff5a5f'][(i+y)%5]}" stroke="${INK}" stroke-width="2"/>`).join('')).join('')}<rect x="0" y="262" width="400" height="78" fill="#d8dde6"/>`,
  street:()=>`<rect width="400" height="340" fill="#bfe6ff"/><rect x="10" y="60" width="90" height="200" fill="#e9e2d0" stroke="${INK}" stroke-width="3"/><rect x="110" y="100" width="70" height="160" fill="#ffd6a5" stroke="${INK}" stroke-width="3"/><rect x="300" y="40" width="90" height="220" fill="#d0d7e8" stroke="${INK}" stroke-width="3"/>${[80,120,160,200].map(y=>`<rect x="25" y="${y}" width="18" height="18" fill="#8fd8ff" stroke="${INK}" stroke-width="2"/><rect x="65" y="${y}" width="18" height="18" fill="#8fd8ff" stroke="${INK}" stroke-width="2"/><rect x="320" y="${y-20}" width="18" height="18" fill="#8fd8ff" stroke="${INK}" stroke-width="2"/><rect x="355" y="${y-20}" width="18" height="18" fill="#8fd8ff" stroke="${INK}" stroke-width="2"/>`).join('')}<rect x="0" y="260" width="400" height="80" fill="#9aa1ad"/><path d="M0,300 H400" stroke="#fff" stroke-width="6" stroke-dasharray="30 20"/><rect x="200" y="120" width="8" height="140" fill="#555"/><path d="M190,110 h60 l14,14 l-14,14 h-60z" fill="#2f6bff" stroke="${INK}" stroke-width="3"/><text x="222" y="130" font-size="16" fill="#fff" text-anchor="middle" font-weight="800">駅 →</text>`,
  station:()=>`<rect width="400" height="340" fill="#e7ecf3"/><rect x="0" y="0" width="400" height="70" fill="#23395d"/><text x="200" y="46" font-size="30" font-weight="800" fill="#fff" text-anchor="middle" letter-spacing="8">駅</text><circle cx="340" cy="120" r="30" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M340,120 V100 M340,120 L355,124" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><rect x="20" y="100" width="120" height="60" fill="#111" stroke="${INK}" stroke-width="3"/><text x="32" y="124" font-size="14" fill="#ffd23f">15:10 東京</text><text x="32" y="148" font-size="14" fill="#ffd23f">15:25 新宿</text><rect x="0" y="262" width="400" height="78" fill="#c3c9d4"/><path d="M0,262 H400" stroke="#ffd23f" stroke-width="8"/>`,
  resto:()=>`<rect width="400" height="340" fill="#fff1e0"/><rect x="0" y="0" width="400" height="60" fill="#c0392b"/>${[0,1,2,3,4].map(i=>`<rect x="${i*82+6}" y="0" width="74" height="80" fill="#1f3c88" stroke="${INK}" stroke-width="2"/>`).join('')}<text x="47" y="50" font-size="26" fill="#fff" text-anchor="middle" font-weight="800">ら</text><text x="129" y="50" font-size="26" fill="#fff" text-anchor="middle" font-weight="800">ー</text><text x="211" y="50" font-size="26" fill="#fff" text-anchor="middle" font-weight="800">め</text><text x="293" y="50" font-size="26" fill="#fff" text-anchor="middle" font-weight="800">ん</text><rect x="0" y="282" width="400" height="58" fill="#b5764a" stroke="${INK}" stroke-width="3"/>`,
  school:()=>`<rect width="400" height="340" fill="#f6efe2"/><rect x="40" y="24" width="220" height="110" fill="#1f5a3a" stroke="#8a5a3c" stroke-width="8"/><text x="60" y="66" font-size="22" fill="#fff" font-weight="800">しゅくだい</text><path d="M60,90 h120 M60,110 h80" stroke="#fff" stroke-width="3" opacity=".7"/><rect x="290" y="30" width="90" height="120" fill="#8fd8ff" stroke="${INK}" stroke-width="4"/><path d="M335,30 V150" stroke="${INK}" stroke-width="3"/><rect x="0" y="292" width="400" height="48" fill="#c79a6b" stroke="${INK}" stroke-width="3"/>`,
  rain:()=>`<rect width="400" height="340" fill="#7d8aa0"/><rect x="10" y="70" width="100" height="190" fill="#9aa4b6" stroke="${INK}" stroke-width="3"/><rect x="300" y="50" width="90" height="210" fill="#a8b0c0" stroke="${INK}" stroke-width="3"/><rect x="0" y="260" width="400" height="80" fill="#5d6675"/><ellipse cx="200" cy="310" rx="60" ry="8" fill="#8fd8ff" opacity=".5"/>${[...Array(40)].map((_,i)=>`<path d="M${(i*53)%400},${(i*37)%300} l-6,18" stroke="#dff3ff" stroke-width="2.5" stroke-linecap="round"/>`).join('')}<path d="M0,20 q40,-20 80,0 q40,-20 80,0 q40,-20 80,0 q40,-20 80,0 q40,-20 80,0 V0 H0Z" fill="#5d6675"/>`,
  shop:()=>`<rect width="400" height="340" fill="#ffeef2"/><path d="M20,40 H380" stroke="#555" stroke-width="5"/>${[40,110,180,250,320].map((x,i)=>`<path d="M${x},40 l-22,22 v70 h44 v-70z" fill="${['#ff5a5f','#2f6bff','#ffd23f','#18a058','#8a5cd6'][i]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`).join('')}<rect x="0" y="282" width="400" height="58" fill="#e9c7d0"/>`,
  home:()=>`<rect width="400" height="340" fill="#fff6e8"/><rect x="40" y="40" width="120" height="90" fill="#8fd8ff" stroke="${INK}" stroke-width="4"/><path d="M100,40 V130 M40,85 H160" stroke="${INK}" stroke-width="3"/><path d="M30,36 h140 v20 h-140z" fill="#ff9fb0" stroke="${INK}" stroke-width="3"/><rect x="270" y="60" width="90" height="70" rx="6" fill="#ffd23f" stroke="${INK}" stroke-width="3"/><rect x="0" y="270" width="400" height="70" fill="#c9a77c" stroke="${INK}" stroke-width="3"/><rect x="230" y="250" width="160" height="40" rx="10" fill="#fff" stroke="${INK}" stroke-width="3"/>`,
  fest:()=>`<rect width="400" height="340" fill="#1b1f4a"/>${[[80,60,'#ff5a5f'],[300,50,'#ffd23f'],[200,90,'#8fd8ff']].map(([x,y,c])=>[...Array(12)].map((_,i)=>`<path d="M${x},${y} l${Math.round(Math.cos(i/12*6.283)*34)},${Math.round(Math.sin(i/12*6.283)*34)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`).join('')).join('')}<path d="M0,150 Q200,120 400,150" stroke="#555" stroke-width="2" fill="none"/>${[30,90,150,210,270,330,390].map((x,i)=>`<ellipse cx="${x}" cy="${148-Math.round(Math.sin(i/6*3.14)*24)}" rx="12" ry="16" fill="#ff7a1a" stroke="${INK}" stroke-width="2"/>`).join('')}<rect x="0" y="270" width="400" height="70" fill="#3a2f5a"/>`,
  cafe:()=>`<rect width="400" height="340" fill="#fdf6ec"/><rect x="120" y="30" width="160" height="110" fill="#8fd8ff" stroke="${INK}" stroke-width="4"/><path d="M200,30 V140 M120,85 H280" stroke="${INK}" stroke-width="3"/><circle cx="60" cy="120" r="20" fill="#2fae55" stroke="${INK}" stroke-width="3"/><rect x="48" y="138" width="24" height="28" fill="#c0392b" stroke="${INK}" stroke-width="3"/><rect x="0" y="286" width="400" height="54" fill="#8a5a3c" stroke="${INK}" stroke-width="3"/>`
};
function drawPanel(p){
  return `<svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${BG[p.bg]()}${p.c.map(([n,x,e])=>CH[n](x,e)).join('')}</svg>`;
}
