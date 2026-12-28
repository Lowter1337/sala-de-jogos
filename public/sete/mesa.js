import * as T from './three.js';
import { seteData as D } from './dados.mjs';

import { forest,bank } from './mata.js';

const color=['#fd5142','#4fd9ff','#9ceb6b','#ffac36'];
const pathColor={'rota-normal':'#f8d794','rota-mata-fechada':'#80d568','rota-agua':'#54dafa','rota-escuridao':'#ca9afa'};
const H=Object.fromEntries(D.houses.map(h=>[h.id,h]));
const art={};
const TAU=2*Math.PI;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function figurine(id){
  const root=new T.Group(),ink=0x221722,brass=0xffba54,skin=0xac502b,red=0xe7291c,leaf=0x59ac41,blue=0x21adc8;
  const mat=c=>new T.MeshStandardMaterial({color:c,metalness:c===brass?.58:.08,roughness:.54});
  const part=(geom,c,x,y,z)=>{const m=new T.Mesh(geom,mat(c));m.position.set(x,y,z);root.add(m);return m};
  const ball=(c,x,y,z,w,h=w,d=w)=>{const m=part(new T.SphereGeometry(1,16,12),c,x,y,z);m.scale.set(w,h,d);return m};
  function strand(c,width,...points){
    return part(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),28,width,9,false),c,0,0,0);
  }
  part(new T.CylinderGeometry(22,26,6,36),brass,0,3,0);
  part(new T.CylinderGeometry(20,23,5,36),color[id],0,8,0);
  ball(ink,0,10,0,19,2,19);
  if(id===3){
    const points=[[15,12,-4],[0,15,-15],[-16,17,0],[0,19,13],[14,25,1],[5,30,-5],[-10,39,0],[0,50,1],[9,57,3]];
    strand(0xde4a08,7,...points);
    strand(brass,2,...points.map(([x,y,z])=>[x,y+4,z+4]));
    ball(0xff7b0c,9,58,5,12,9,12);
    for(let n=0;n<6;n++)part(new T.ConeGeometry(4,17,8),n%2?brass:red,7-n*3,69-n*2,0).rotation.z=.45;
    for(const x of [3,15])ball(ink,x,59,15,2.5);
    strand(red,1,[10,54,15],[10,53,20],[14,52,24]);
  }else{
    const body=[red,blue,leaf][id];
    if(id===1){
      strand(blue,8,[0,34,0],[10,22,4],[2,14,11],[-14,15,5],[-17,20,-3]);
      for(const s of [-1,1])ball(0x85ffc6,-17+s*5,24,-6,5,10,2).rotation.z=-s*.6;
    }else for(const s of id===0?[1]:[-1,1]){
      strand(skin,4,[s*4,33,0],[s*7,22,6],[s*5,13,1]);
      ball(skin,s*5,13,5,5,3,8);
    }
    ball(body,0,32,0,11,9,9);ball(id===0?skin:body,0,42,0,10,12,8);
    if(id!==0)ball(ink,0,51,-6,16,23,12);
    for(const s of [-1,1]){
      strand(skin,3,[s*8,44,0],[s*15,39,3],[s*16,s<0?35:52,9]);
      ball(skin,s*16,s<0?35:52,9,4);
    }
    ball(skin,0,57,1,14,14,13);ball(ink,0,64,-1,15,10,14);
    for(const s of [-1,1]){
      ball(ink,s*5,56,13,2.3,3,2);ball(0xffffff,s*5,57,14.6,.8);
      ball(brass,s*13,53,5,2);
    }
    if(id===0){
      part(new T.CylinderGeometry(12,16,8,24),red,0,68,0);
      strand(red,6,[1,72,0],[-5,78,0],[-16,76,-2],[-25,70,0]);ball(brass,-26,68,0,4);
    }else if(id===2){
      for(let s=-3;s<=3;s++)ball(s%2?leaf:0xb9d635,s*4,71-Math.abs(s)*2,5,3,10,4).rotation.z=-s*.3;
      strand(0xbd7332,2,[17,12,8],[16,48,9],[19,71,8]);ball(leaf,19,71,8,4,8,4);
    }else{
      for(let i=0;i<5;i++)ball(0xff86af,-10+Math.sin(i*1.256)*4,65+Math.cos(i*1.256)*4,11,3.2);
      ball(brass,-10,65,14,3);
    }
  }
  return root;
}

export async function mountMap(box,pick,canWalk,walk,describe){
  const files=new Set(['mapa','saci','iara','boitata','caipora',...D.houses.map(h=>h.icon),...D.links.map(l=>l.gate).filter(k=>k.startsWith('bloqueio'))]);
  await Promise.all([...files].map(async k=>{const img=new Image();img.src='/sete/'+k+'.webp';await img.decode();art[k]=img;}));
  const board=document.createElement('canvas');board.width=2680;board.height=1840;
  const ctx=board.getContext('2d');ctx.scale(2,2);ctx.translate(40,35);
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,5000);
  const models=[],texture=new T.CanvasTexture(board);
  texture.colorSpace=T.SRGBColorSpace;
  let legTime=1050;
  let nature,last=0,disposed=false,visible=true,elapsed=0,renderer,flat,state,sel,zoom=1,dx=630,dy=425,tilt=.79,w,h,scale,down,dirty=true,stamp='',moving=0;
  const quiet=()=>document.body.classList.contains('still');
  if(gl){
    renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.35:1.7));
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    // Keep the route surfaces flat while lifting the forest between paths.
    const land=new T.PlaneGeometry(1340,920,186,126);
    const vertices=land.attributes.position;
    const segments=D.links.map(({a,b})=>[H[a],H[b]]);
    function ground(x,y){
      let distance=150;
      for(const [a,b] of segments){
        const u=b.x-a.x,v=b.y-a.y;
        const t=clamp(((x-a.x)*u+(y-a.y)*v)/(u*u+v*v),0,1);
        const ax=x-a.x-t*u,ay=y-a.y-t*v;
        distance=Math.min(distance,Math.sqrt(ax*ax+ay*ay));
      }
      const level=clamp((distance-29)/19,0,1);
      const edge=clamp(Math.min(x+40,y+35,1300-x,885-y)/24,0,1);
      return {distance,height:level*edge*clamp((bank(x,y)-27)/14,0,1)*(10+5*Math.sin(x/15)*Math.cos(y/19)+5*Math.sin((x+y)/13))};
    }
    for(let i=0;i<vertices.count;i++){
      vertices.setZ(i,ground(vertices.getX(i)+630,425-vertices.getY(i)).height);
    }
    land.computeVertexNormals();
    const floor=new T.Mesh(land,new T.MeshLambertMaterial({map:texture,color:0xededed}));
    floor.rotation.x=-Math.PI/2;floor.position.set(630,0,425);scene.add(floor);
    for(const [y,c,a,b] of [[-6,0xb9803c,1350,930],[-21,0x42241a,1360,940],[-36,0xd59e55,1364,944]]){
      const rim=new T.Mesh(new T.BoxGeometry(a,12,b),new T.MeshStandardMaterial({color:c}));rim.position.set(630,y-1,425);scene.add(rim);
    }
    const light=new T.DirectionalLight(0xffefbd,2.2);light.position.set(300,800,600);scene.add(light,new T.HemisphereLight(0xfffbee,0xa79ba1,1.85));
    for(let i=0;i<4;i++){const pawn=figurine(i);pawn.visible=false;scene.add(pawn);models.push(pawn);}
    for(const icon of ['santuario','batalha-obrigatoria','descanso','comerciante','altar-garrafa-do-saci']){
      const texture=new T.Texture(art[icon]);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;
      const mat=new T.SpriteMaterial({map:texture,alphaTest:.1});
      for(const h of D.houses.filter(j=>j.icon===icon)){
        const landmark=new T.Sprite(mat),size=icon==='santuario'?70:48;
        landmark.position.set(h.x,12,h.y-4);landmark.scale.set(size,size,1);scene.add(landmark);
      }
    }
    nature=forest(scene,H,D.links,ground);
  }else flat=canvas.getContext('2d');
  box.replaceChildren(canvas);
  const disk=(x,y,r,fill,stroke,l=3)=>{
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke();}
  };
  const label=(s,x,y,c='#fff3c8',size=20)=>{
    ctx.fillStyle=c;ctx.font='bold '+size+'px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y);
  };
  function paint(){
    ctx.drawImage(art.mapa,-40,-35,1340,920);ctx.fillStyle='#031c20bf';ctx.fillRect(-40,-35,1340,920);
    const here=state.seats.find(q=>q.id===state.me)?.pos;
    for(const l of D.links){
      const a=H[l.a],b=H[l.b],x=(a.x+b.x)/2,y=(a.y+b.y)/2;
      const nearby=l.a===here||l.b===here;
      if(nearby){ctx.shadowColor='#7affd5';ctx.shadowBlur=14}
      for(const [c,t] of [['#10160e',nearby?16:12],[pathColor[l.type],nearby?10:6],...(nearby?[['#ffffda',3]]:[])]){
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineWidth=t;ctx.strokeStyle=c;ctx.stroke();
      }
      ctx.shadowBlur=0;
      if(l.gate!=='sem-bloqueio'){
        disk(x,y,18,'#16161b','#ffc55e',2);ctx.drawImage(art[l.gate],x-17,y-17,34,34);
      }else if(l.type!=='rota-normal'){
        disk(x,y,11,'#092328',pathColor[l.type],2);label('2',x,y+1,pathColor[l.type],15);
      }
    }
    for(const node of D.houses){
      const {id,x,y,icon}=node,r=icon==='santuario'?38:icon==='casa-neutra'?23:30;
      const path=state.paths.find(l=>l.to===id);
      const mark=sel===id?'#fff':path&&!path.locked?'#77ffbc':state.goals.includes(id)?'#ffcf54':icon==='batalha-obrigatoria'?'#ff825c':'#c99951';
      if(path||sel===id||state.goals.includes(id)){
        ctx.save();ctx.shadowBlur=16;ctx.shadowColor=mark;
        disk(x,y,r+5,'#051311',mark,path||sel===id?3:1);
        ctx.restore();
      }
      disk(x,y+4,r+3,'#0c1713','#101710',3);
      disk(x,y,r+1,'#092920',mark,sel===id||path?5:2);
      ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();ctx.drawImage(art[icon],x-r,y-r,2*r,2*r);ctx.restore();
      if(state.goals.includes(id)){disk(x+20,y-22,15,'#ffdf7c','#59371b');label('?',x+20,y-21,'#3d210a',24);}
      if(state.piles[id]===0){disk(x,y,r,'#041715aa');label('–',x,y);}
      if(path){disk(x-20,y+19,14,path.locked?'#ab3324':'#73efbd','#082b21');label(path.locked?'×':path.cost,x-20,y+20,path.locked?'white':'#07251f');}
    }
    for(const [i,q] of state.seats.entries()){
      const {x,y}=H[q.pos];const group=state.seats.filter(v=>v.pos===q.pos);
      const offset=(group.indexOf(q)-(group.length-1)/2)*30;
      if(q.id===state.me){
        ctx.save();ctx.shadowBlur=18;ctx.shadowColor='#ffe47c';
        disk(x+offset,y+8,31,'#fff2894d','#fff3ab',4);
        ctx.restore();
      }
      disk(x+offset,y+8,23,'#09151996',color[q.pawn],4);
      if(flat)ctx.drawImage(art[['saci','iara','caipora','boitata'][q.pawn]],x+offset-25,y-59,50,72);
      else {
        const m=models[q.pawn],to=new T.Vector3(x+offset,2,y+5);
        if(!m.visible)m.position.copy(to);
        if(!m.userData.to?.equals(to)){
          const duration=m.visible&&m.userData.house!==q.pos?legTime:210;
          m.userData={house:q.pos,from:m.position.clone(),to,start:performance.now(),duration};
          moving=Math.max(moving,m.userData.start+duration);
        }
        m.visible=true;
      }
    }
    texture.needsUpdate=true;dirty=true;
  }
  function resize(){
    cancelPointer();w=box.clientWidth;h=box.clientHeight;if(!w||!h)return;
    if(renderer)renderer.setSize(w,h,false);else{canvas.width=w*2;canvas.height=h*2;}
    frame();
  }
  function frame(){
    const t=renderer?tilt:1;scale=Math.min(w/1370,h/(965*t+40))*zoom;
    dx=clamp(dx,630-665*(1-1/zoom),630+665*(1-1/zoom));
    dy=clamp(dy,425-465*(1-1/zoom),425+465*(1-1/zoom));
    if(renderer){
      cam.left=-w/2/scale;cam.right=-cam.left;cam.top=h/2/scale;cam.bottom=-cam.top;cam.updateProjectionMatrix();
      cam.position.set(dx,2000*t,dy+2000*Math.sqrt(1-t*t));cam.lookAt(dx,0,dy);
    }
    dirty=true;
  }
  function draw(now){
    if(disposed||!box.isConnected)return;
    requestAnimationFrame(draw);
    if(!state||!w||!h||!visible||document.hidden)return;
    if(!moving && !dirty && document.querySelector('dialog[open]'))return;
    if(box.parentElement.querySelector('.ring3d'))return;
    const still=quiet();
    if(!dirty&&(flat||(!moving&&(still||now-last<(w<760?62:40)))))return;
    if(!still)elapsed+=Math.min(100,now-last)/1000;
    last=now;
    dirty=false;
    if(flat){
      flat.setTransform(2,0,0,2,0,0);flat.clearRect(0,0,w,h);flat.translate(w/2,h/2);flat.scale(scale,scale);flat.drawImage(board,-40-dx,-35-dy,1340,920);
      if(down?.pawn&&down.moved)flat.drawImage(art[['saci','iara','caipora','boitata'][mine().pawn]],down.x-dx-30,down.y-dy-78,60,84);
      return;
    }
    if(still||now>=moving)moving=0;
    nature.wildlife(elapsed);
    for(const [id,m] of models.entries())if(m.visible){
      if(still)m.userData.start=-2000;
      nature.animate(m,id,now,still);
      if(down?.pawn&&down.moved&&id===mine().pawn){
        m.position.set(down.x,10,down.y);m.scale.multiplyScalar(1.12);
      }
    }
    nature.finish();
    renderer.render(scene,cam);
  }
  const position=e=>{const rect=canvas.getBoundingClientRect();return [dx+(e.clientX-rect.left-w/2)/scale,dy+(e.clientY-rect.top-h/2)/scale/(renderer?tilt:1)];};
  // Positions in board coordinates, including the offset for shared spaces.
  const mine=()=>state?.seats.find(q=>q.id===state.me);
  const tiltFactor=()=>renderer?tilt:1;
  function onPawn(x,y){
    const p=mine();if(!p||!canWalk())return false;
    const n=H[p.pos],group=state.seats.filter(q=>q.pos===p.pos);
    const px=n.x+(group.indexOf(p)-(group.length-1)/2)*30;
    const height=renderer?65*Math.sqrt(1-tilt*tilt)/tilt:54;
    const radius=clamp(16/scale,26,45);
    return Math.hypot(px-x,(clamp(y,n.y-height,n.y+8)-y)*tiltFactor())<=radius;
  }
  const hint=document.createElement('div'),marker=document.createElement('div');
  hint.className='pawnHint';marker.className='pawnTarget';hint.hidden=marker.hidden=true;
  box.append(hint,marker);
  let hoverHouse;
  function target(x,y){
    const distance=n=>Math.hypot(n.x-x,(n.y-y)*tiltFactor());
    const n=D.houses.reduce((a,b)=>distance(a)<distance(b)?a:b);
    return distance(n)<=clamp(20/scale,32,46)?n:null;
  }
  function movePawn(x,y){
    const p=mine(),n=target(x,y);
    down.x=x;down.y=y;dirty=true;
    if(n?.id===hoverHouse&&!hint.hidden)return;
    hoverHouse=n?.id;
    const r=state.paths.find(l=>l.to===n?.id),fly=p.flight?.includes(n?.id);
    const cable=r?.cable&&p.pc&&r.cost>1;
    const trip=state.travel?.[n?.id],segment=trip?.stop??trip;
    const valid=fly&&p.mv>=2||segment&&p.mv>=segment.needed||cable&&p.mv>=r.cost-1;
    trail.hidden=true;
    if(trip?.route.length)trace(n.id);
    hint.hidden=false;marker.hidden=!n||n.id===p.pos;
    if(!marker.hidden){
      marker.style.left=(w/2+(n.x-dx)*scale)+'px';
      marker.style.top=(h/2+(n.y-dy)*scale*tiltFactor())+'px';
      marker.style.width=marker.style.height=clamp(80*scale,32,105)+'px';
      marker.classList.toggle('invalid',!valid);
    }
    hint.classList.toggle('invalid',!marker.hidden&&!valid);
    const stop=trip?.stop;
    hint.textContent=marker.hidden?'Solte em uma casa para caminhar':
      !trip?(r?.locked?'Tranca · '+r.gate:'Sem rota aberta'):
      fly&&p.mv>=2&&p.mv<segment.needed?'Voo · 2 passos':
      (valid?'':'Faltam passos · ')+segment.cost+(segment.cost===1?' passo':' passos')+
      (stop?(stop.action==='challenge'?' até o rival':stop.action?' até a interação':stop.fight?' até a batalha':' até a decisão'):cable?' · desconto disponível':'')+
      (stop&&stop.to!==n.id&&!stop.action?' · parada obrigatória':'');
  }
  const tip=document.createElement('aside'),trail=document.createElement('canvas');
  tip.className='houseTip';tip.hidden=true;tip.setAttribute('role','tooltip');
  trail.className='routeTrail';trail.hidden=true;
  box.append(trail);document.body.append(tip);
  let reading,timer;
  function hideTip(){
    clearTimeout(timer);reading=null;tip.hidden=trail.hidden=true;
  }
  function trace(id,route=state.travel?.[id]?.route,start=mine().pos){
    if(!route?.length)return;
    trail.width=w*2;trail.height=h*2;trail.hidden=false;
    const pen=trail.getContext('2d');pen.scale(2,2);
    pen.lineCap='round';pen.lineJoin='round';pen.beginPath();
    for(const k of [start,...route]){
      const n=H[k];pen.lineTo(w/2+(n.x-dx)*scale,h/2+(n.y-dy)*scale*tiltFactor());
    }
    pen.strokeStyle='#032622bb';pen.lineWidth=6;pen.stroke();
    pen.setLineDash([6,5]);pen.lineWidth=3;pen.strokeStyle='#ffe69b';pen.stroke();
    const stop=down?.pawn||reading?state.travel?.[id]?.stop:null;
    if(stop&&stop.to!==id){
      const m=H[stop.to];
      pen.setLineDash([]);pen.strokeStyle='#ff895d';pen.lineWidth=4;pen.beginPath();
      pen.arc(w/2+(m.x-dx)*scale,h/2+(m.y-dy)*scale*tiltFactor(),clamp(36*scale,12,45),0,TAU);pen.stroke();
      pen.strokeStyle='#ffe69b';pen.lineWidth=3;
    }
    const n=H[id];pen.setLineDash([]);pen.beginPath();
    pen.arc(w/2+(n.x-dx)*scale,h/2+(n.y-dy)*scale*tiltFactor(),clamp(32*scale,10,42),0,TAU);pen.stroke();
  }
  function readHouse(e){
    if(e.pointerType!=='mouse'||!state||state.fight||state.waypoint||state.lossChoice||state.decision||state.returnChoice||state.pact||mine().peek||state.phase!=='expedition')return hideTip();
    const n=target(...position(e));
    if(!n)return hideTip();
    if(reading===n.id)return;
    hideTip();reading=n.id;
    timer=setTimeout(()=>{
      if(disposed||down||!canvas.isConnected||document.querySelector('dialog[open]'))return hideTip();
      tip.innerHTML=describe(n.id,true);tip.hidden=false;trace(n.id);
      const rect=canvas.getBoundingClientRect();
      const x=rect.left+w/2+(n.x-dx)*scale,y=rect.top+h/2+(n.y-dy)*scale*tiltFactor();
      const gap=clamp(40*scale,24,90),width=tip.offsetWidth;
      tip.style.left=clamp(x+gap+width<innerWidth-10?x+gap:x-gap-width,8,innerWidth-width-8)+'px';
      tip.style.top=clamp(y-tip.offsetHeight/2,8,innerHeight-tip.offsetHeight-8)+'px';
    },140);
  }
  canvas.onpointerleave=hideTip;
  window.addEventListener('scroll',hideTip,true);
  function cancelPointer(){
    hideTip();
    if(!down)return;
    const id=down.id;down=undefined;hoverHouse=undefined;
    marker.hidden=hint.hidden=true;canvas.style.cursor='';dirty=true;
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  }
  canvas.onpointerdown=e=>{
    hideTip();
    if(down||!state||!e.isPrimary||e.button!==0)return;
    const [x,y]=position(e);
    down={id:e.pointerId,startX:e.clientX,startY:e.clientY,dx,dy,pawn:onPawn(x,y),serial:state.serial};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!down){readHouse(e);if(state)canvas.style.cursor=onPawn(...position(e))?'grab':'move';return}
    if(down.id!==e.pointerId)return;
    const sx=e.clientX-down.startX,sy=e.clientY-down.startY;
    if(!down.moved&&Math.hypot(sx,sy)<6)return;
    down.moved=true;
    if(down.pawn){
      if(!canWalk())return cancelPointer();
      canvas.style.cursor='grabbing';movePawn(...position(e));return;
    }
    dx=down.dx-sx/scale;dy=down.dy-sy/scale/tiltFactor();frame();
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(down?.id===e.pointerId)cancelPointer()};
  canvas.onpointerup=e=>{
    if(!down||down.id!==e.pointerId)return;
    const {moved,pawn,serial}=down,[x,y]=position(e),n=target(x,y),r=canvas.getBoundingClientRect();
    cancelPointer();
    if(!moved){if(n)pick(n.id);return}
    if(!pawn||!canWalk()||serial!==state.serial||!n||n.id===mine().pos)return;
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)walk(n.id);
  };
  const escape=e=>{if(e.key==='Escape')cancelPointer()};
  window.addEventListener('keydown',escape);
  window.addEventListener('blur',cancelPointer);
  function control(key){
    cancelPointer();
    if(key==='home'){dx=630;dy=425;zoom=1;}
    if(key==='tilt')tilt=tilt===.79?.98:.79;
    if(key==='focus'){zoom=2.35;const n=H[state.seats.find(q=>q.id===state.me).pos];dx=n.x;dy=n.y;}
    if(key==='+'||key==='-')zoom=clamp(zoom*(key==='+'?1.32:1/1.32),1,4);
    frame();
  }
  canvas.onwheel=e=>{e.preventDefault();if(down)return;control(e.deltaY<0?'+':'-');};
  const motion=new MutationObserver(()=>{dirty=true});
  motion.observe(document.body,{attributes:true,attributeFilter:['class']});
  const view=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true});
  view.observe(box);
  const obs=new ResizeObserver(resize);obs.observe(box);resize();requestAnimationFrame(draw);
  async function animateRoute(journey,onStep){
    cancelPointer();
    const original=state,route=journey.legs.map(l=>l.to);
    legTime=Math.max(420,Math.min(740,3400/route.length));
    try{
      for(const [i,leg] of journey.legs.entries()){
        if(disposed||quiet()||document.hidden)break;
        state={...original,paths:[],seats:original.seats.map(q=>q.id===journey.who?{...q,pos:leg.to}:q)};
        sel=leg.to;paint();onStep(leg,i);
        const n=H[leg.to];
        if(Math.abs(n.x-dx)*scale>w*.45||Math.abs(n.y-dy)*tiltFactor()*scale>h*.42){
          dx=n.x;dy=n.y;frame();
        }
        trace(route.at(-1),route.slice(i),i?route[i-1]:journey.from);
        hint.hidden=false;hint.classList.remove('invalid');
        hint.textContent='Caminhando · '+(i+1)+' / '+route.length+' · '+leg.mv+' passos restantes';
        await new Promise(resolve=>setTimeout(resolve,legTime+30));
      }
    }finally{
      hint.hidden=trail.hidden=true;legTime=1050;stamp='';state=original;
    }
  }
  return {control,animateRoute,flat:!!flat,update(s,i){
    if(down&&down.serial!==s.serial)cancelPointer();
    state=s;sel=i;
    const k=JSON.stringify([s.turn,s.serial,i]);if(k===stamp)return;hideTip();stamp=k;paint();
  },dispose(){
    window.removeEventListener('scroll',hideTip,true);tip.remove();trail.remove();
    cancelPointer();window.removeEventListener('keydown',escape);window.removeEventListener('blur',cancelPointer);
    disposed=true;obs.disconnect();view.disconnect();motion.disconnect();
    const resources=new Set([texture]);
    scene.traverse(m=>{
      if(m.isInstancedMesh)resources.add(m);
      if(m.material){resources.add(m.material);resources.add(m.geometry);resources.add(m.material.map)}
    });
    for(const r of resources)r?.dispose();
    renderer?.dispose();
  }};
}
