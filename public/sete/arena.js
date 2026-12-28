import {soundBank} from './sons.js';
import * as T from './three.js';
import {seteData as D} from './dados.mjs';
const C=D.creatures,pi=Math.PI,{sin,cos}=Math;
const tones={'Água':0x31dfff,Fogo:0xff7029,Planta:0x8cf464,Vento:0xadeedd,Elétrico:0xffd744,'Elétrico·Vento':0xcbb3ff};
const hue=id=>tones[C[id].el];
const mesh=(g,geo,c,x,y,z,shine=false)=>{
  const m=new T.Mesh(geo,shine?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.66,flatShading:true}));
  m.position.set(x,y,z);g.add(m);return m;
};
const ball=(g,c,x,y,z,w,h=w,d=w,shine=false)=>{
  const m=mesh(g,new T.SphereGeometry(1,14,10),c,x,y,z,shine);m.scale.set(w,h,d);return m;
};
const spike=(g,c,x,y,z,r,h,angle=0)=>{
  const m=mesh(g,new T.ConeGeometry(r,h,8),c,x,y,z);m.rotation.z=angle;return m;
};
function tube(g,c,r,points){
  return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),26,r,9,false),c,0,0,0);
}
function clear(root){
  root.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});
  root.clear();
}

// Local +Z faces the rival. The miniatures share silhouettes by creature family.
function figure(id){
  const g=new T.Group(),c=hue(id),ink=0x191527,gold=0xffc44b,skin=0xac542d;
  const is=(...ids)=>ids.includes(id);
  const orb=(...args)=>ball(g,...args),tip=(...args)=>spike(g,...args);
  const pair=fn=>[-1,1].forEach(fn);
  const eyes=(y,z,x=.21)=>{
    pair(s=>{orb(ink,s*x,y,z,.092,.115,.07);orb(0xffffff,s*x+.02,y+.04,z+.064,.029)});
  };
  if(is(0,1,2,23,30,31,37,58,86,15)){
    const coal=is(0,1,2)?0x401d25:0x145257;
    tube(g,coal,.22,[[.35,.25,-.6],[-.7,.25,-.4],[-.55,.25,.6],[.57,.25,.56],[.63,.38,-.31],[.1,.57,-.32],[-.22,.85,.1],[0,1.33,.16],[0,1.62,.44]]);
    for(let i=0;i<14;i++)orb(c,.65*cos(i*.48),.425,.55*sin(i*.48),.084,.075,.09,true);
    orb(coal,0,1.68,.52,.46,.36,.54);orb(c,0,1.59,.89,.35,.145,.28);
    eyes(1.79,.97,.24);
    for(let j=-2;j<=2;j++)tip(j%2?gold:c,j*.14,2.07,.36,.15,.78-.14*Math.abs(j),-j*.26);
    if(id===15)for(const j of [-3,-2,-1,1,2,3]){
      const x=j*.39,y=2.25-Math.abs(j)*.32;
      tube(g,coal,.12,[[0,.42,0],[x,.8,-.22],[x,y,.1]]);
      orb(gold,x,y,.1,.22,.22,.31);
    }
  }else if(is(9,10,14,42,48,49,71,80,81,90,91,94)){
    orb(0x48302d,0,.89,0,.56,.72,.5);orb(c,0,1,.26,.41,.53,.31);
    orb(0x342339,0,1.63,.16,.56,.53,.49);
    pair(s=>{
      orb(c,s*.23,1.65,.55,.23,.24,.11);
      for(let j=0;j<5;j++)orb(j%2?c:0x225467,s*(.64+.14*j),1.18+j*.115,-.1*j,.16,.6,.13).rotation.z=-s*.91;
      orb(gold,s*.23,.22,.17,.14,.15,.29);
    });
    eyes(1.66,.64,.23);
    tip(gold,0,1.42,.72,.13,.36,pi).rotation.x=-.8;
  }else if(is(19,20,70,72,92)){
    orb(0x167998,0,1,0,.68,.69,1.01);orb(0x92e3d6,0,.84,.47,.59,.41,.65);
    pair(s=>{orb(c,s*.72,.92,-.14,.49,.1,.24);orb(c,0,1+s*.32,-1,.15,.47,.31).rotation.x=-s*.52});
    tip(c,0,1.67,-.19,.26,.71);eyes(1.22,.86,.36);
  }else if(is(11,12,13,17,18,25,27,29,52,59,60,61,62,64,65,68,74,75,79,82,89)){
    const horse=is(27,61,62,68,75),turtle=is(59,60),fur=turtle?0x2d7862:horse?0x552929:is(64,65)?0xd7832b:0x77412b;
    orb(fur,0,.78,0,.59,.53,.94);
    if(turtle)orb(0x27402c,0,1,0,.81,.61,1.05);
    pair(s=>{
      for(const z of [-.52,.52])orb(fur,.35*s,.4,z,.16,.43,.18);
      tip(c,s*.32,1.94,.57,.17,.54,-s*.4);
      for(let j=0;j<4;j++)orb(c,s*.53,.92,.42-j*.29,.082);
    });
    tube(g,fur,.11,[[0,.76,-.72],[0,.62,-1.34],[.27,1.24,-1.28]]);
    orb(fur,0,1.24,.56,.44,.54,.37);
    if(id!==62){
      orb(fur,0,1.59,.76,.47,.46,.5);orb(ink,0,1.48,1.14,.28,.19,.24);eyes(1.7,1.17);
    }else for(let j=-2;j<=2;j++)tip(j%2?c:gold,j*.12,1.78,.58,.22,1.25-.13*Math.abs(j),-.22*j);
  }else{
    const water=is(6,7,8),red=is(3,4,5,26),saci=is(84,85),hair=red?0xe02b12:is(53,95)?gold:ink;
    if(water){
      tube(g,0x119e9c,.24,[[0,.94,0],[0,.45,.25],[-.2,.26,-.3],[-.32,.32,-.96]]);
      pair(s=>orb(c,-.32+s*.21,.43,-1.13,.18,.13,.41).rotation.y=-s*.55);
    }else for(const s of saci?[1]:[-1,1]){
      orb(skin,s*.17,.46,0,.14,.44,.14);orb(skin,s*.17,.11,red?-.105:.105,.15,.105,.24);
    }
    orb(saci?0xdf2812:c,0,.83,0,.4,.23,.32);orb(water?0x108582:skin,0,1.15,0,.36,.42,.27);
    orb(hair,0,1.72,-.22,.565,water?.94:.58,.49);
    orb(is(34,54,56)?0x448c39:skin,0,1.76,.12,.52,.53,.49);
    orb(hair,0,2.09,.02,.56,.31,.52);
    pair(s=>{
      orb(skin,s*.43,1.18,.13,.128,.36,.15).rotation.z=s*.34;
      orb(skin,s*.54,1,.27,.145);orb(gold,s*.49,1.62,.16,.083);
      if(water)orb(hair,s*.46,1.38,-.06,.18,.69,.28);
    });
    eyes(1.76,.56);
    if(red)for(let j=-3;j<=3;j++)tip(j%2?0xff691c:hair,j*.131,2.32,-.05,.18,.74-.11*Math.abs(j),-j*.26);
    if(water)for(let j=0;j<5;j++)orb(0xff779b,.34+.1*cos(j*1.26),2.12+.1*sin(j*1.26),.43,.078);
    if(saci||id===34)tip(saci?0xef2718:0x652982,0,2.41,0,.63,1.02);
    if(id===34)orb(0x448c39,0,1.61,.61,.39,.18,.4);
    if(!red&&!water&&!saci)tube(g,gold,.04,[[.57,.14,.34],[.55,1,.28],[.64,2,.29]]);
  }
  return g;
}

function ring(parent,c,x,y,z,r,size=.026){
  const m=mesh(parent,new T.TorusGeometry(r,size,6,56),c,x,y,z,true);
  m.rotation.x=pi/2;return m;
}
// Illustrated cards use the original portrait without mirroring the artwork.
function portrait(id,onReady){
  const g=new T.Group(),body=new T.Group();
  g.add(body);body.position.y=1.36;
  const w=3.32,h=2.59;
  const outline=new T.Shape(),r=.135;
  outline.moveTo(-w/2+r,-h/2);
  outline.lineTo(w/2-r,-h/2);outline.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
  outline.lineTo(w/2,h/2-r);outline.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
  outline.lineTo(-w/2+r,h/2);outline.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
  outline.lineTo(-w/2,-h/2+r);outline.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
  mesh(body,new T.ExtrudeGeometry(outline,{depth:.09,bevelSize:.045,bevelThickness:.03,bevelSegments:2}),0xc08740,0,0,-.065);
  const cv=document.createElement('canvas');cv.width=700;cv.height=546;
  const ctx=cv.getContext('2d'),color='#'+hue(id).toString(16).padStart(6,'0');
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,fog:false}));
  body.add(face);face.position.z=.06;
  const img=new Image();
  function paint(loaded){
    ctx.clearRect(0,0,700,546);ctx.save();
    ctx.beginPath();ctx.roundRect(0,0,700,546,27);ctx.clip();
    ctx.fillStyle='#071d1e';ctx.fillRect(0,0,700,546);
    if(loaded){
      const scale=Math.max(700/img.width,468/img.height);
      ctx.drawImage(img,350-img.width*scale/2,234-img.height*scale/2,img.width*scale,img.height*scale);
    }
    const gradient=ctx.createLinearGradient(0,354,0,480);
    gradient.addColorStop(0,'#03192100');gradient.addColorStop(1,'#031915');
    ctx.fillStyle=gradient;ctx.fillRect(0,354,700,192);
    ctx.strokeStyle='#ffdc88';ctx.lineWidth=6;ctx.beginPath();ctx.roundRect(7,7,686,532,22);ctx.stroke();
    ctx.lineWidth=2;ctx.strokeStyle=color;ctx.beginPath();ctx.roundRect(17,17,666,512,16);ctx.stroke();
    ctx.fillStyle='#ffebbc';ctx.textAlign='center';ctx.font='bold 51px Georgia';
    ctx.fillText(C[id].name,350,499,604);
    for(const x of [36,664])for(const y of [36,510]){
      ctx.save();ctx.translate(x,y);ctx.rotate(pi/4);ctx.fillStyle=color;ctx.fillRect(-12,-12,24,24);
      ctx.strokeStyle='#ffe197';ctx.lineWidth=4;ctx.strokeRect(-15,-15,30,30);ctx.restore();
    }
    ctx.restore();map.needsUpdate=true;
  }
  paint(false);img.onload=()=>{paint(true);onReady()};img.src='/sete/c'+id+'.webp';
  return g;
}
function stage(scene,units,cards,onReady){
  scene.background=new T.Color(0x052629);
  scene.fog=new T.FogExp2(0x094440,.019);
  scene.add(new T.HemisphereLight(0xfff6d2,0x877dc2,1.93));
  const sun=new T.DirectionalLight(0xffe7be,2.42);sun.position.set(4,7,6);scene.add(sun);
  const rim=new T.DirectionalLight(0x59ffe6,3);rim.position.set(-1,4,-6);scene.add(rim);
  mesh(scene,new T.CylinderGeometry(6.8,7,.38,64),0x102320,0,-.28,0);
  for(const r of [2,4.8,5,6.55])ring(scene,0x99723c,0,-.076,0,r);
  for(let j=0;j<33;j++){
    const x=7.4*cos(j*.099),z=-6.9*sin(j*.099)-.6;
    const h=2+1.7*cos(j*13);
    mesh(scene,new T.CylinderGeometry(.16,.42,8,7),0x342720,x,2,z);
    ball(scene,j%2?0x124a39:0x176042,x,h+2,z,1.46,1.31,1.63);
    for(const s of [-1,1])spike(scene,j%2?0x388c49:0x116249,x,.42,z+1,.33,2+sin(j),s*.59);
  }
  for(const x of [-5.6,-1.4,1.4,5.6]){
    mesh(scene,new T.CylinderGeometry(.17,.29,1.6,6),0x7e4724,x,.75,-2.4);
    ring(scene,0xffba52,x,1.49,-2.4,.22,.055);
    ball(scene,0xffad35,x,1.82,-2.4,.14,.35,.14,true);
    const light=new T.PointLight(0xff8c29,4,4);light.position.set(x,2,-2.4);scene.add(light);
  }
  return units.map(({id},i)=>{
    const x=i?3.13:-3.13;
    mesh(scene,new T.CylinderGeometry(1.73,1.9,.24,32),0x805930,x,.03,0);
    mesh(scene,new T.CylinderGeometry(1.69,1.7,.17,32),0x193134,x,.18,0);
    ring(scene,hue(id),x,.28,0,1.55,.044);ring(scene,hue(id),x,.28,0,1.37,.014);
    const g=cards?portrait(id,onReady):figure(id);scene.add(g);return g;
  });
}

// Roll a polyhedron and align one face with the camera for the server value.
function die(parent,sides,value,color,cam){
  const geo=new (sides===4?T.TetrahedronGeometry:sides===12?T.DodecahedronGeometry:T.IcosahedronGeometry)(.68);
  const group=new T.Group();parent.add(group);
  const m=mesh(group,geo,color,0,0,0);
  m.add(new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:0xffefb0})));
  const normal=new T.Vector3().fromBufferAttribute(geo.attributes.normal,0);
  const face=new T.Vector3().fromBufferAttribute(geo.attributes.position,0).dot(normal);
  m.quaternion.setFromUnitVectors(normal,new T.Vector3(0,0,1));
  const cv=document.createElement('canvas');cv.width=cv.height=128;
  const pen=cv.getContext('2d');pen.fillStyle='#fffadf';pen.textAlign='center';pen.textBaseline='middle';
  pen.font='900 83px Arial';pen.fillText(value,64,69);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const label=new T.Mesh(new T.PlaneGeometry(.72,.72),new T.MeshBasicMaterial({map,transparent:true,depthTest:false}));
  label.position.z=face+.01;label.renderOrder=4;group.add(label);
  return (t,x)=>{
    group.position.set(x,1.55+Math.abs(sin(t*2*pi))*(1-t)*1.45,1);
    group.rotation.set(cam.rotation.x+pi*4*(1-t)**2,pi*2*(1-t),0);
    label.visible=t>.81;
  };
}
const clamp=t=>Math.max(0,Math.min(t,1));
const captions={flare:'Clarão',track:'Rastro de fogo',burst:'Golpe preparado',guard:'Contra-ataque'};
export function outcome(e){
  if(e.capture!=null)return e.capture?'Captura bem-sucedida':'A criatura escapou';
  if(e.escape!=null)return 'Fuga bem-sucedida';
  if(e.charm!=null)return 'Enfeitiçou!';
  if(e.attacker==null)return 'Empate';
  if(e.dodge)return 'Esquiva!';
  if(e.reserve)return 'Anhangá · −'+e.damage+' ♥';
  return (e.adv?'Vantagem! ':'')+(captions[e.move]||C[e.units[e.attacker].id].el)+' · −'+e.damage+' ♥';
}
export function rollText(r,e){
  const [title,n,v,k]=r;
  return title+' · D'+n+'  '+(n===4?(title==='Dano'&&e.adv?'maior de '+v+' e '+k+(e.absorbed?'':' + 1')+(r[4]?' + '+r[4]:''):r.slice(2).join(' + ')):['Poder','Nova disputa'].includes(title)?v+' × '+k:v+' · '+C[e.units[k].id].name);
}
function spell(parent,el){
  const c=tones[el],electric=el.includes('Elétrico'),wind=el.includes('Vento');
  const parts=Array.from({length:24},(_,i)=>{
    const m=el==='Fogo'||el==='Planta'?spike(parent,i%2?c:el==='Fogo'?0xffdf57:0x218446,0,0,0,.095,.49):
      ball(parent,i%3?c:0xffffff,0,0,0,.078,.078,.078,true);
    return m;
  });
  const arcs=wind?[0,1,2].map(i=>ring(parent,i?c:0xffffff,0,0,0,.53+i*.16)):[];
  const bolt=electric?tube(parent,0xffde25,.095,[[0,0,0],[1,.37,0],[1.7,-.16,0],[2.5,.22,0],[3,-.26,0],[3.8,.23,0],[5,0,0]]):null;
  return (p,sign)=>{
    const x=sign*(p*5-2.5);
    parent.visible=p>0&&p<1;
    if(!parent.visible)return;
    if(bolt){bolt.position.set(-2.5,1.73,0);bolt.scale.y=.7+sin(p*46)*.5;}
    arcs.forEach((m,i)=>{m.position.set(x,1.3+i*.28,0);m.rotation.set(p*9+i,.55,p*9)});
    parts.forEach((m,i)=>{
      const t=clamp(p-i*.009),a=i*2.4+p*7,r=.2+(i%5)*.15;
      m.position.set(sign*(t*6.2-2.7),1.44+r*cos(a)+(el==='Água'?sin(t*pi)*1.4:el==='Fogo'?t*.65:0),sin(a)*r);
      m.rotation.set(a,0,el==='Planta'?a:sign*1.1);
      m.scale.setScalar((m.geometry.type==='ConeGeometry'?1.25:.13)*sin(pi*p)*(1+(i%3)*.35));
    });
  };
}

let renderer,key,scene,raf,attach,bank;
export function silence(){
  bank?.stop();bank=null;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
export function closeArena(){
  silence();cancelAnimationFrame(raf);key=null;
  if(scene)clear(scene);
  scene=null;attach=null;
  if(renderer){renderer.dispose();renderer.forceContextLoss();renderer=null;}
}
export function arena(box,units,e,done,getAudio){
  if(!box){if(scene)closeArena();return}
  const quiet=document.body.classList.contains('still');
  const cards=localStorage.getItem("sete-duel")!=="figure";
  const next=JSON.stringify([cards,units.map(t=>t.id),e?.id,quiet]);
  if(key===next){attach(box);return}
  silence();cancelAnimationFrame(raf);
  if(scene)clear(scene);
  if(!renderer){
    const cv=document.createElement('canvas'),context=cv.getContext('webgl2',{antialias:true});
    if(!context){
      box.classList.add('flatDuel');
      for(const [i,u] of units.entries()){const img=new Image();img.dataset.battle=i;img.src='/sete/c'+u.id+'.webp';img.alt=C[u.id].name;box.append(img)}
      if(e){
        box.parentElement.querySelector('.blow').textContent=e.rolls.map(r=>rollText(r,e)).join(' · ')+' · '+outcome(e);
        setTimeout(done,1700);
      }else box.parentElement.querySelector('.duelStyle').hidden=true;
      return;
    }
    renderer=new T.WebGLRenderer({canvas:cv,context,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  }
  key=next;scene=new T.Scene();
  const cam=new T.OrthographicCamera(-6,6,2.32,-2.32,.1,45);
  cam.position.set(0,5.2,13);cam.lookAt(0,1.34,0);
  const figures=stage(scene,units,cards,()=>{if(quiet&&key===next&&box.isConnected)renderer.render(scene,cam)}),pool=new T.Group(),magic=new T.Group();
  scene.add(pool,magic);
  const attacker=e?.attacker??e?.charm,element=C[units[attacker??0].id].el;
  const fx=spell(magic,element);
  const text=document.createElement('span');text.className='rollread';
  // Project a focusable target over each card, including during attack animations.
  const targets=units.map((u,i)=>{
    const b=document.createElement('button');
    b.className='battleTarget';b.dataset.battle=i;
    b.setAttribute('aria-label','Ver carta de '+C[u.id].name);
    return b;
  });
  const projected=new T.Vector3();
  attach=node=>{box=node;box.replaceChildren(renderer.domElement,...targets,text)};
  attach(box);
  const rolls=e?.rolls||[],period=Math.min(965,3700/Math.max(1,rolls.length)),start=performance.now();
  function cue(kind,options){
    if(quiet||document.hidden||!e)return;
    const ctx=getAudio?.();
    if(ctx?.state!=='running')return;
    try{bank??=soundBank(ctx);bank.play(kind,options)}catch{silence()}
  }
  let launched=false,evaded=false;
  const side=attacker===0?-.42:.42;
  let impact=false,last=-100,round=-1,dice=[],width=0,height=0;
  function draw(now){
    if(!box.isConnected)return;
    if(!quiet||e)raf=requestAnimationFrame(draw);
    if(now-last<(e?22:55)&&last>=0)return;
    last=now;
    if(width!==box.clientWidth||height!==box.clientHeight){
      width=box.clientWidth;height=box.clientHeight;
      if(!width||!height){if(e)done();return}
      renderer.setSize(width,height,false);
      cam.top=6*height/width;cam.bottom=-cam.top;cam.updateProjectionMatrix();
    }
    const ms=quiet?1e6:Math.max(0,now-start),index=Math.floor(ms/period),r=rolls[index];
    if(round!==index){
      clear(pool);round=index;dice=[];
      if(r){
        const pair=['Poder','Nova disputa'].includes(r[0]);
        const values=pair||r[1]===4?r.slice(2):[r[2]];
        const duration=(period*.47-ms%period)/1000;
        if(duration>.05)cue('roll',{sides:r[1],count:values.length,duration});
        dice=values.map((v,i)=>die(pool,r[1],v,pair&&i?0xa62920:0x18568a,cam));
      }
    }
    const progress=clamp((ms%period)/(period*.47));
    dice.forEach((roll,i)=>roll(progress,(i-(dice.length-1)/2)*1.42));
    const p=clamp((ms-period*rolls.length)/860),strike=attacker!=null;
    if(r&&progress>.94){
      const readout=box.parentElement.querySelector('.blow');
      readout.textContent=rolls.slice(0,index+1).map(r=>rollText(r,e)).join('  •  ');
    }
    if(strike&&!launched&&p>.065&&p<.65){
      launched=true;
      cue('attack',{side});cue('spell',{side,element});
    }
    if(e?.dodge&&!evaded&&p>.35&&p<.9){
      evaded=true;cue('dodge',{side:-side});
    }
    if(!impact&&p>.69&&e?.damage){
      if(p<1)cue('impact',{side:-side,adv:e.adv});
      impact=true;
      const target=1-attacker,panel=box.parentElement.querySelectorAll('.duelHeads>div')[target];
      const hp=e.after?.[target]??Math.max(0,units[target].hp-e.damage);
      panel.querySelector('meter').value=hp;
      panel.querySelector('.health').textContent=hp;
      panel.classList.add('struck');
    }
    text.textContent=r?(progress<.93?r[0]+' · D'+r[1]:rollText(r,e)):e?outcome(e):'';
    fx(strike?clamp((p-.09)/.75):0,attacker===0?1:-1);
    figures.forEach((m,i)=>{
      const dir=i?-1:1,hit=strike&&i!==attacker,go=i===attacker;
      const shift=sin(pi*clamp((p-.35)/.65)),jump=hit&&e.dodge?shift:0;
      const recoil=hit&&!e.dodge?sin(pi*clamp((p-.68)/.32)):0;
      const run=e?.escape===i?p:0;
      m.position.set(-dir*(3.13+(go?-1.04*sin(pi*p):jump*(cards?.57:.99)+recoil*(cards?.24:.52))+run*3),.29+jump*(cards?.6:1.02)+run*.7,0);
      m.rotation.y=dir*((cards?.32:.95)+.16*sin(pi*p)+run*2);
      m.rotation.z=dir*(recoil*(cards?.18:.42)+jump*(cards?.17:.3)-(go?.24*sin(pi*p):0));
      m.scale.y=quiet||cards?1:1+.028*sin(ms*.0038+i);
      if(cards)m.rotation.x=-.17;
      if(e?.capture&&i===1)m.scale.setScalar(1-p*.98);
    });
    renderer.render(scene,cam);
    if(e||!targets[0].style.left)figures.forEach((m,i)=>{
      projected.set(0,1.36,0).applyMatrix4(m.matrixWorld).project(cam);
      targets[i].style.left=(50+projected.x*50)+'%';
      targets[i].style.top=(50-projected.y*50)+'%';
    });
    if(e&&ms>=period*rolls.length+1180){cancelAnimationFrame(raf);setTimeout(done,quiet?650:0);}
  }
  raf=requestAnimationFrame(draw);
}
