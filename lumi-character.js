(()=>{
'use strict';
var K='#1c1640';
function spk(x,y,s){return '<path class="lspk" d="M'+x+' '+(y-3*s)+'l'+(.9*s)+' '+(2.1*s)+' '+(2.1*s)+' '+(.9*s)+'-'+(2.1*s)+' '+(.9*s)+'-'+(.9*s)+' '+(2.1*s)+'-'+(.9*s)+'-'+(2.1*s)+'-'+(2.1*s)+'-'+(.9*s)+' '+(2.1*s)+'-'+(.9*s)+'z" fill="#ffd23d" stroke="'+K+'" stroke-width=".8"/>'}
var MOUTH=/<path d="M27 51\.5q5 6 10 0z"[^>]*\/>/,TONGUE=/<path d="M29\.5 54\.3[^>]*\/>/,EYES=/<g class="eyes">.*?<\/g>/;

function mascot(i){var K='#1c1640';return '<svg viewBox="0 0 64 74"><defs>'+
 '<radialGradient id="mb'+i+'" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff2f9"/><stop offset=".35" stop-color="#ffb8dc"/><stop offset=".75" stop-color="#ff7ebd"/><stop offset="1" stop-color="#f2569f"/></radialGradient>'+
 '<linearGradient id="mg'+i+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#ffb100"/></linearGradient></defs>'+
 '<ellipse cx="32" cy="70.5" rx="16" ry="2.6" fill="rgba(28,22,64,.18)"/>'+
 '<g class="marm l"><path d="M12 46q-6 2-7 8" stroke="'+K+'" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M12 46q-6 2-7 8" stroke="#ff8cc6" stroke-width="4.4" stroke-linecap="round" fill="none"/></g>'+
 '<g class="marm r"><path d="M52 46q6-2 8-8" stroke="'+K+'" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M52 46q6-2 8-8" stroke="#f56aae" stroke-width="4.4" stroke-linecap="round" fill="none"/></g>'+
 '<path d="M32 21c13.6 0 23 9.4 23 23 0 13-9.6 22-23 22S9 57 9 44c0-13.6 9.4-23 23-23z" fill="url(#mb'+i+')" stroke="'+K+'" stroke-width="2.4"/>'+
 '<ellipse cx="21" cy="30" rx="6" ry="3.2" fill="#fff" opacity=".6" transform="rotate(-30 21 30)"/>'+
 '<g class="mcrown"><path d="M20 23L17.5 9.5L25.5 15L32 5.5L38.5 15L46.5 9.5L44 23Z" fill="url(#mg'+i+')" stroke="'+K+'" stroke-width="2.2" stroke-linejoin="round"/>'+
 '<path d="M20.5 19.5h23" stroke="'+K+'" stroke-width="1.4" opacity=".5"/><circle cx="32" cy="5.5" r="2.4" fill="#ff4f93" stroke="'+K+'" stroke-width="1.4"/><circle cx="17.5" cy="9.5" r="2" fill="#49a6e0" stroke="'+K+'" stroke-width="1.4"/><circle cx="46.5" cy="9.5" r="2" fill="#5fd27a" stroke="'+K+'" stroke-width="1.4"/>'+
 '<path class="mtw" d="M51 4l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="#ffd23d" stroke="'+K+'" stroke-width=".8"/></g>'+
 '<g class="eyes"><ellipse cx="25" cy="43" rx="5" ry="6.2" fill="#fff" stroke="'+K+'" stroke-width="1.8"/><ellipse cx="39" cy="43" rx="5" ry="6.2" fill="#fff" stroke="'+K+'" stroke-width="1.8"/>'+
 '<circle cx="25.8" cy="44.4" r="3.2" fill="'+K+'"/><circle cx="39.8" cy="44.4" r="3.2" fill="'+K+'"/><circle cx="24.6" cy="42.8" r="1.3" fill="#fff"/><circle cx="38.6" cy="42.8" r="1.3" fill="#fff"/></g>'+
 '<ellipse cx="18" cy="51" rx="3.8" ry="2.3" fill="#ff3d84" opacity=".5"/><ellipse cx="46" cy="51" rx="3.8" ry="2.3" fill="#ff3d84" opacity=".5"/>'+
 '<path d="M27 51.5q5 6 10 0z" fill="#3b1446" stroke="'+K+'" stroke-width="1.8" stroke-linejoin="round"/><path d="M29.5 54.3q2.5 1.5 5 0q-2.5-1.3-5 0z" fill="#ff7aa5"/></svg>'}

function mascotZen(i){var K='#1c1640',m=mascot(i);
 m=m.replace(/<g class="marm l">.*?<\/g>/,'').replace(/<g class="marm r">.*?<\/g>/,'');
 m=m.replace(/<g class="eyes">.*?<\/g>/,'<path d="M19.5 42.5q5.5 5.5 11 0M33.5 42.5q5.5 5.5 11 0" stroke="'+K+'" stroke-width="2.6" stroke-linecap="round" fill="none"/>');
 m=m.replace(/<path d="M27 51\.5q5 6 10 0z"[^>]*\/>/,'<path d="M28 51.5q4 4 8 0" stroke="'+K+'" stroke-width="2.2" stroke-linecap="round" fill="none"/>').replace(/<path d="M29\.5 54\.3[^>]*\/>/,'');
 var extra='<path d="M12 48q-6 6-3 13" stroke="'+K+'" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M12 48q-6 6-3 13" stroke="#ff8cc6" stroke-width="4.4" stroke-linecap="round" fill="none"/>'+
 '<path d="M52 48q6 6 3 13" stroke="'+K+'" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M52 48q6 6 3 13" stroke="#f56aae" stroke-width="4.4" stroke-linecap="round" fill="none"/>'+
 '<path d="M10 63q22 9 44 0" stroke="'+K+'" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M10 63q22 9 44 0" stroke="#f56aae" stroke-width="5" stroke-linecap="round" fill="none"/>'+
 '<ellipse cx="24" cy="66.5" rx="8" ry="3.8" fill="#ff8cc6" stroke="'+K+'" stroke-width="1.8"/><ellipse cx="40" cy="66.5" rx="8" ry="3.8" fill="#ff8cc6" stroke="'+K+'" stroke-width="1.8"/>'+
 '<circle cx="9.5" cy="61.5" r="3.6" fill="#ff8cc6" stroke="'+K+'" stroke-width="1.8"/><circle cx="54.5" cy="61.5" r="3.6" fill="#f56aae" stroke="'+K+'" stroke-width="1.8"/>';
 return m.replace('</svg>',extra+'</svg>')}

function lumiSVG(st,id){var m;if(st==='calm')return mascotZen(id);m=mascot(id);
  if(st==='celebrating'||st==='encouraging'){m=m.replace(MOUTH,'<path d="M25.5 50.5q6.5 10.5 13 0z" fill="#3b1446" stroke="'+K+'" stroke-width="1.8" stroke-linejoin="round"/><path d="M29 55.8q3 2.4 6 0q-3-1.9-6 0z" fill="#ff7aa5"/>').replace(TONGUE,'')}
  if(st==='celebrating'){m=m.replace(EYES,'<path d="M20 45q5-7 10 0M34 45q5-7 10 0" stroke="'+K+'" stroke-width="2.8" stroke-linecap="round" fill="none"/>').replace(/M12 46q-6 2-7 8/g,'M12 44q-7-4-7-12').replace(/M52 46q6-2 8-8/g,'M52 44q7-4 7-12');m=m.replace('</svg>',spk(5,24,1.6)+spk(60,26,1.3)+spk(57,58,1)+'</svg>')}
  if(st==='encouraging')m=m.replace('</svg>',spk(58,24,1.2)+'</svg>');
  if(st==='sleeping'){m=m.replace(EYES,'<path d="M20 43q5 4.5 10 0M34 43q5 4.5 10 0" stroke="'+K+'" stroke-width="2.6" stroke-linecap="round" fill="none"/>').replace(MOUTH,'<ellipse cx="32" cy="53.5" rx="2.3" ry="2.7" fill="#3b1446" stroke="'+K+'" stroke-width="1.4"/>').replace(TONGUE,'');
    m=m.replace(/<g class="marm l">.*?<\/g>/,'').replace(/<g class="marm r">.*?<\/g>/,'');m=m.replace('</svg>','<text class="lz" x="50" y="24" font-size="9" font-weight="700" fill="#6b7cff" font-family="Fredoka,sans-serif">z</text><text class="lz b" x="55" y="15" font-size="12" font-weight="700" fill="#6b7cff" font-family="Fredoka,sans-serif">Z</text></svg>')}
  if(st==='focused'){m=m.replace(EYES,'<g class="eyes"><ellipse cx="25" cy="44" rx="5" ry="4.6" fill="#fff" stroke="'+K+'" stroke-width="1.8"/><ellipse cx="39" cy="44" rx="5" ry="4.6" fill="#fff" stroke="'+K+'" stroke-width="1.8"/><circle cx="25.8" cy="44.8" r="3" fill="'+K+'"/><circle cx="39.8" cy="44.8" r="3" fill="'+K+'"/></g><path d="M19.5 38l10 1.5M44.5 38l-10 1.5" stroke="'+K+'" stroke-width="2.4" stroke-linecap="round"/>').replace(MOUTH,'<path d="M28.5 53.5h7" stroke="'+K+'" stroke-width="2.4" stroke-linecap="round"/>').replace(TONGUE,'');
    m=m.replace('<g class="mcrown">','<path d="M10.5 33q21.5-8 43 0" stroke="'+K+'" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M10.5 33q21.5-8 43 0" stroke="#3a7bff" stroke-width="3.4" fill="none" stroke-linecap="round"/><g class="mcrown">')}
  if(st==='thinking'){m=m.replace(/<circle cx="25\.8" cy="44\.4" r="3\.2"/,'<circle cx="27" cy="42" r="3.2"').replace(/<circle cx="39\.8" cy="44\.4" r="3\.2"/,'<circle cx="41" cy="42" r="3.2"').replace(MOUTH,'<path d="M28.5 54q3.5 1.6 7-.8" stroke="'+K+'" stroke-width="2.3" stroke-linecap="round" fill="none"/>').replace(TONGUE,'');
    m=m.replace('</svg>','<circle class="lth" cx="53" cy="22" r="1.9" fill="#fff" stroke="'+K+'" stroke-width="1.2"/><circle class="lth b" cx="57.5" cy="15" r="2.6" fill="#fff" stroke="'+K+'" stroke-width="1.2"/><circle class="lth c" cx="61" cy="7" r="3.4" fill="#fff" stroke="'+K+'" stroke-width="1.2"/></svg>')}
  return m}

var ACC={
 sprout:'<path d="M32 6q-1.5-5.5 2.5-8.5q2 5-2.5 8.5z" fill="#5fd27a" stroke="'+K+'" stroke-width="1.1"/><path d="M32 6q-4-3.5-7.5-1.5q3.5 4 7.5 1.5z" fill="#7fe0b4" stroke="'+K+'" stroke-width="1.1"/>',
 scarf:'<path d="M15 56q17 8 34 0" stroke="'+K+'" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M15 56q17 8 34 0" stroke="#3aa8ff" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M41 60l4 9" stroke="'+K+'" stroke-width="6.5" stroke-linecap="round"/><path d="M41 60l4 9" stroke="#3aa8ff" stroke-width="3.4" stroke-linecap="round"/>',
 cape:'<path d="M15 40q-8 18 1 31h32q9-13 1-31z" fill="#8458e0" stroke="'+K+'" stroke-width="2.2" stroke-linejoin="round"/>',
 aura:'<circle cx="32" cy="42" r="31" fill="none" stroke="#ffd23d" stroke-width="2.4" stroke-dasharray="2 5" stroke-linecap="round"/>'
};

let serial=0;
const palettes={rose:['#fff2f9','#ffb8dc','#ff7ebd','#f2569f'],peach:['#fff1e3','#ffd0aa','#ffad83','#ef875f'],sky:['#eefaff','#bceaff','#75cfff','#449ee9'],sun:['#fffce8','#fff0a1','#ffdb55','#f6b938'],lav:['#f6f0ff','#ddcaff','#b99aef','#9771cf'],mint:['#effff5','#bcf4d6','#7cddb2','#48b78b'],gold:['#fff9d5','#ffe68a','#ecc14d','#c08c25'],rainbow:['#ffb8dc','#ffe680','#7ce1bf','#ad99ff']};
window.lumi=function(mood='happy',options={}){
 const allowed=['happy','encouraging','thinking','focused','calm','celebrating','sleeping'];
 if(!allowed.includes(mood))mood='happy';
 const id='lumi-'+(++serial),level=Math.max(1,Number(options.level)||1);
 let svg=lumiSVG(mood,id);
 if(mood==='encouraging')svg=svg.replace(/<ellipse cx="39" cy="43"[^>]*\/>/,'<path d="M34 43q5-5 10 0" fill="none" stroke="#19163D" stroke-width="2.5"/>').replace(/<circle cx="39.8"[^>]*\/>/,'').replace(/<circle cx="38.6"[^>]*\/>/,'');
 if(level>=10)svg=svg.replace('<g class="marm l">',ACC.cape+'<g class="marm l">');
 if(level>=15)svg=svg.replace('<g class="marm l">',ACC.aura+'<g class="marm l">');
 svg=svg.replace('</svg>',(level>=4?ACC.sprout:'')+(level>=7?ACC.scarf:'')+'</svg>');
 const colors=palettes[options.skin]||palettes.rose;
 palettes.rose.forEach((color,i)=>{svg=svg.replaceAll(color,colors[i]);});
 svg=svg.replaceAll('#ff8cc6',colors[2]).replaceAll('#f56aae',colors[3]);
 return svg.replace('<svg ',`<svg class="lumi-art mood-${mood}" role="img" aria-label="Lumi" xmlns="http://www.w3.org/2000/svg" `);
};
window.LumiCharacter={moods:['happy','encouraging','thinking','focused','calm','celebrating','sleeping'],palettes};
})();
