import { figurine } from './peoes.js';
import * as T from './three.js';
import {duneRoads,mapFor,docks,portNames} from './mapas.mjs';

import { forest,bank,atmosphere } from './mata.js';

const color=['#fd5142','#4fd9ff','#9ceb6b','#ffac36'];
const pathColor={'rota-normal':'#f8d794','rota-mata-fechada':'#80d568','rota-agua':'#54dafa','rota-escuridao':'#ca9afa'};

const art={};
const TAU=2*Math.PI;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// Peças de latão sobre o relevo. A posição lógica continua no plano das trilhas.
function ornaments(scene,D,H){
  const dummy=new T.Object3D();
  const batch=(geometry,material,rows)=>{
    const mesh=new T.InstancedMesh(geometry,material,rows.length);
    rows.forEach(([x,y,z,r,angle,c],i)=>{
      dummy.position.set(x,y,z);dummy.scale.setScalar(r);
      dummy.rotation.set(0,angle,0);dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(c));
    });
    scene.add(mesh);
  };
  const trim=[];
  for(const side of [-1,1]){
    for(let x=0;x<=1260;x+=42)trim.push([x,-21,425+side*470,7,0,0xf7bc60]);
    for(let z=5;z<=845;z+=42)trim.push([630+side*680,-21,z,7,0,0xf7bc60]);
  }
  const brass=new T.MeshStandardMaterial({metalness:.42,roughness:.46});
  batch(new T.OctahedronGeometry(1),brass,trim);
  const pillars=[],crowns=[],rings=[],flames=[];
  for(const h of D.houses){
    if(h.icon==='santuario'){
      // Dois pilares de pedra com frisos escalonados e cristais de cores diferentes.
      for(const side of [-1,1]){
        const x=h.x+side*39,z=h.y-18;
        for(const [y,r,c] of [[5,13,0x455e49],[12,11,0x76956c],[19,9,0x476349],[26,9,0x456648],[33,11,0x809563]]){
          pillars.push([x,y,z,r,.39,c]);
        }
        for(const y of [11,31,38])rings.push([x,y,z,11,.39,0xffc653]);
        crowns.push([x,49,z,10,0,h.x<630?0x64ffe5:0xffc357]);
      }
    }
    if(h.icon==='descanso'){
      const x=h.x+21,z=h.y+9;
      for(let i=0;i<7;i++){
        const a=i*TAU/7;
        pillars.push([x+9*Math.cos(a),4,z+9*Math.sin(a),4,a,0x857664]);
      }
      flames.push([x,14,z,9,0,0xf96016],[x-4,11,z+3,6,0,0xffcf32],[x+3,10,z+4,5,0,0xffed85]);
    }
  }
  batch(new T.CylinderGeometry(.9,1,.8,8),new T.MeshLambertMaterial(),pillars);
  batch(new T.CylinderGeometry(1,1,.23,8),brass,rings);
  const crystal=new T.OctahedronGeometry(1);crystal.scale(1,1.5,1);
  batch(crystal,new T.MeshStandardMaterial({emissive:0x224137}),crowns);
  const fire=new T.OctahedronGeometry(1);fire.scale(1,1.7,1);
  batch(fire,new T.MeshBasicMaterial(),flames);
  const torus=new T.TorusGeometry(1,.056,6,40);
  torus.rotateX(Math.PI/2);
  batch(torus,brass,D.houses.filter(n=>n.icon!=='casa-neutra').map(n=>[
    n.x,3,n.y,n.icon==='santuario'?40:31,0,
    n.icon==='batalha-obrigatoria'?0xef754e:n.icon==='descanso'?0x83ffc0:0xffc76b
  ]));
  // Um único desenho para os sete marcadores, sem identificar o item oculto.
  const stamp=document.createElement('canvas');stamp.width=stamp.height=128;
  const ctx=stamp.getContext('2d');
  ctx.translate(64,64);
  const glow=ctx.createRadialGradient(0,0,24,0,0,64);
  glow.addColorStop(0,'#ffb700ae');glow.addColorStop(1,'#ffb70000');
  ctx.fillStyle=glow;ctx.fillRect(-64,-64,128,128);
  ctx.rotate(Math.PI/4);ctx.lineJoin='round';
  ctx.lineWidth=12;ctx.strokeStyle='#39210f';ctx.strokeRect(-29,-29,58,58);
  ctx.fillStyle='#49260d';ctx.fillRect(-29,-29,58,58);
  ctx.lineWidth=6;ctx.strokeStyle='#ffda74';ctx.strokeRect(-29,-29,58,58);
  ctx.rotate(-Math.PI/4);ctx.font='bold 55px Georgia';ctx.textAlign='center';ctx.fillStyle='#fff5c3';ctx.fillText('?',0,19);
  const atlas=new T.CanvasTexture(stamp);atlas.colorSpace=T.SRGBColorSpace;
  const medallion=new T.SpriteMaterial({map:atlas,depthWrite:false});
  const jewels=Array.from({length:7},()=>{
    const m=new T.Sprite(medallion);m.scale.set(57,57,1);m.visible=false;scene.add(m);return m;
  });
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffec8b}),42);
  sparks.frustumCulled=false;scene.add(sparks);
  let goals=[];
  return {
    update(s){
      goals=s.goals.map(id=>H[id]).filter(Boolean).slice(0,7);
      jewels.forEach((m,i)=>{m.visible=!!goals[i]});
    },
    tick(t,still){
      sparks.count=still?0:goals.length*6;
      goals.forEach((n,i)=>{
        const phase=t*1.8+i;
        jewels[i].position.set(n.x+21,30+4*Math.sin(phase),n.y-16);
        if(still)return;
        for(let j=0;j<6;j++){
          const u=phase*.44+j*2.4;
          dummy.position.set(n.x+Math.cos(u)*33,9+10*(1+Math.sin(u*3)),n.y+Math.sin(u)*33);
          dummy.scale.setScalar(1.7+Math.sin(phase+j));dummy.updateMatrix();
          sparks.setMatrixAt(i*6+j,dummy.matrix);
        }
      });
      sparks.instanceMatrix.needsUpdate=true;
    }
  };
}

export async function mountMap(box,pick,canWalk,walk,describe,toggleRoads,roadMarks,D=mapFor()){
  const H=Object.fromEntries(D.houses.map(h=>[h.id,h])),lake=D.id==='lua',dry=D.id==='sertao';
  let dunes,lastPhase;

  let marks=null;
  const files=new Set(['mapa','saci','iara','boitata','caipora',...D.houses.map(h=>h.icon),...D.links.map(l=>l.gate).filter(k=>k.startsWith('bloqueio'))]);
  const token=q=>{
    const skin=state.players.find(p=>p.id===q.id)?.cosmetics?.figure;
    return art[skin?'mini-'+skin:['saci','iara','caipora','boitata'][q.pawn]];
  };
  if(dry)files.add('c97');
  if(lake||dry){files.delete('mapa');files.add(lake?'lago-noite':'sertao')}
  const moonTime={value:0};
  await Promise.all([...files].map(async k=>{const img=new Image();img.src='/sete/'+k+'.webp';await img.decode();art[k]=img;}));
  const board=document.createElement('canvas');board.width=2680;board.height=1840;
  const ctx=board.getContext('2d');ctx.scale(2,2);ctx.translate(40,35);
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
  if(!gl)await Promise.all(['rasga','boto','bumba','cuca'].map(async id=>{
    const k='mini-'+id,img=new Image();img.src='/sete/'+k+'.webp';await img.decode();art[k]=img;
  }));
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,5000);
  const models=[],texture=new T.CanvasTexture(board);
  texture.colorSpace=T.SRGBColorSpace;
  let legTime=1050;
  let nature,last=0,disposed=false,visible=true,elapsed=0,renderer,flat,state,sel,zoom=1,dx=630,dy=425,tilt=.79,w,h,scale,down,dirty=true,stamp='',moving=0;
  let cameraMove, pinch,decor;
  const touches=new Map();
  const quiet=()=>document.body.classList.contains('still');
  if(gl){
    renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.35:1.7));
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    // Keep the route surfaces flat while lifting the forest between paths.
    const land=new T.PlaneGeometry(1340,920,186,126);
    const vertices=land.attributes.position;
    const segments=(dry?duneRoads(D,5):[...D.links,...(D.crossings||[])]).map(({a,b})=>[H[a],H[b]]);
    const sculpt=dry?Object.keys(D.dunes).map(k=>H[k]):[];
    function ground(x,y){
      let distance=150;
      for(const [a,b] of segments){
        const u=b.x-a.x,v=b.y-a.y;
        const t=clamp(((x-a.x)*u+(y-a.y)*v)/(u*u+v*v),0,1);
        const ax=x-a.x-t*u,ay=y-a.y-t*v;
        distance=Math.min(distance,Math.sqrt(ax*ax+ay*ay));
      }
      if(dry)for(const n of sculpt){
        const a=x-n.x,b=y-n.y,r=Math.hypot(a,b);
        if(r<113&&r>34){
          const taper=Math.sin(Math.PI*(r-34)/79)*clamp((distance-8)/14,0,1);
          const ridge=b*.88-a*.48+8*Math.sin(a/22);
          return {distance,height:taper*(14+13*Math.sin(ridge/12)+3*Math.cos(ridge*.74))};
        }
      }
      const valley=dry?1:Math.min(...[[1075,379,54],[412,600,41],[1260,194,38]].map(([a,b,r])=>clamp((Math.hypot(x-a,y-b)-r)/18,0,1)));
      const level=lake&&Math.hypot((x-630)/258,(y-425)/135)<1?0:valley*clamp((distance-29)/19,0,1);
      const edge=clamp(Math.min(x+40,y+35,1300-x,885-y)/24,0,1);
      return {distance,height:level*edge*(dry?1:clamp((bank(x,y)-27)/14,0,1))*(26+11*Math.sin(x/36)*Math.cos(y/29)+9*Math.sin((x+y)/33))};
    }
    for(let i=0;i<vertices.count;i++){
      vertices.setZ(i,ground(vertices.getX(i)+630,425-vertices.getY(i)).height);
    }
    land.computeVertexNormals();
    const floor=new T.Mesh(land,new T.MeshLambertMaterial({map:texture,color:0xededed}));
    if(lake)floor.material.onBeforeCompile=shader=>{
      shader.uniforms.lunarTime=moonTime;
      shader.fragmentShader='uniform float lunarTime;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 basin=(vMapUv-.5)*vec2(1.0,1.45);
        float radius=length(basin);
        float wave=sin(175.*radius-2.1*lunarTime+1.4*sin(110.*basin.x+lunarTime));
        float sheen=pow(.5+.5*wave,6.)*(1.-smoothstep(.035,.19,radius));
        diffuseColor.rgb+=vec3(.05,.26,.36)*sheen*max(0.,diffuseColor.b-diffuseColor.r);
      `);
    };
    floor.rotation.x=-Math.PI/2;floor.position.set(630,0,425);scene.add(floor);
    for(const [y,c,a,b] of [[-6,lake?0x7aabdc:0xb9803c,1350,930],[-21,lake?0x251c52:0x42241a,1360,940],[-36,lake?0x88c7ed:0xd59e55,1364,944]]){
      const rim=new T.Mesh(new T.BoxGeometry(a,12,b),new T.MeshStandardMaterial({color:c}));rim.position.set(630,y-1,425);scene.add(rim);
    }
    const light=new T.DirectionalLight(lake?0xc2deff:0xffefbd,lake?1.85:2.2);light.position.set(300,800,600);
    const sky=new T.HemisphereLight(lake?0xdedaff:0xfffbee,lake?0x58478d:0xa79ba1,1.85);
    scene.add(light,sky);
    if(dry)dunes=(await import('./caatinga.js')).caatinga(scene,ground,light,sky,Object.keys(D.dunes).map(k=>H[k]));
    for(const icon of ['santuario','batalha-obrigatoria','descanso','comerciante','altar-garrafa-do-saci']){
      const texture=new T.Texture(art[icon]);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;
      const mat=new T.SpriteMaterial({map:texture,alphaTest:.1});
      for(const h of D.houses.filter(j=>j.icon===icon)){
        const landmark=new T.Sprite(mat),size=icon==='santuario'?70:48;
        landmark.position.set(h.x,12,h.y-4);landmark.scale.set(size,size,1);scene.add(landmark);
      }
    }
    nature=forest(scene,H,D.links,ground,lake,dry);
    decor=ornaments(scene,D,H);
  }else flat=canvas.getContext('2d');
  box.replaceChildren(canvas);
  const climateLayer=renderer&&atmosphere(box,D);
  const disk=(x,y,r,fill,stroke,l=3)=>{
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke();}
  };
  const label=(s,x,y,c='#fff3c8',size=20)=>{
    ctx.fillStyle=c;ctx.font='bold '+size+'px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y);
  };
  // Keep numbers above the 3D scenery and legible at any zoom level.
  const labels=document.createElement('div');
  labels.className='stepLabels';labels.setAttribute('aria-hidden','true');box.append(labels);
  const flower=document.createElement('button');
  flower.className='moonFlower';flower.dataset.naia='';flower.hidden=true;
  flower.setAttribute('aria-label','Naiá · ver vida, acessos e recompensas');
  if(lake)box.append(flower);
  let pins=[];
  function placeLabels(){
    if(!w||!h||!scale)return;
    if(!flower.hidden){
      flower.style.left=(w/2+(630-dx)*scale)+'px';flower.style.top=(h/2+(425-dy)*scale*(renderer?tilt:1))+'px';
      flower.style.width=clamp(82*scale,26,90)+'px';
    }
    for(const [el,n] of pins){
      const x=w/2+(n.x-dx)*scale,y=h/2+(n.y-dy+26)*scale*(renderer?tilt:1);
      el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
    }
  }
  function paint(){
    flower.hidden=!state.lake?.guardian.awake;
    labels.replaceChildren();pins=[];
    for(const [id,tag] of Object.entries(marks||{})){
      const el=document.createElement('b');
      el.className=tag.kind;
      el.textContent=(tag.kind==='fight'?'▲ ':tag.kind==='action'?'◆ ':'')+tag.cost+(tag.special?'*':'');
      labels.append(el);pins.push([el,H[id]]);
    }
    if(!marks&&state.story)for(const id of new Set([...state.story.marks.flatMap(r=>r.sites),state.mission?.mark,state.mission?.exit])){
      if(!H[id])continue;
      const pin=document.createElement('b');pin.className='portPin sand';pin.textContent='◆ '+id;
      labels.append(pin);pins.push([pin,{x:H[id].x+22,y:H[id].y-46}]);
    }
    const climate=state.desert;
    if(dry){
      if(lastPhase!=null&&lastPhase!==climate.phase&&[0,2,4,5].includes(climate.phase)){
        const note=document.createElement('div');note.className='sandNotice';
        note.textContent=climate.phase===5?'Noite das Almas · passagens reabertas':'Os ventos do sertão mudaram as dunas!';
        note.setAttribute('role','status');labels.parentElement.append(note);setTimeout(()=>note.remove(),3000);
      }
      lastPhase=climate.phase;
    }
    if(dry&&climate.city&&!marks&&mine().pos!==climate.city){
      const el=document.createElement('b'),n=H[climate.city];
      el.className='portPin sand';el.textContent=climate.cityWon?'Cidade explorada':'✦ Cidade Soterrada';
      labels.append(el);pins.push([el,{x:n.x+(n.x>1050?-62:62),y:n.y-111}]);
    }
    if(dry&&!marks){
      const el=document.createElement('b'),n=H[climate.caravan];
      el.className='portPin sand';el.textContent='✦ Caravana';labels.append(el);pins.push([el,{x:n.x,y:n.y-69}]);
    }
    if(lake)for(const id of Object.keys(docks)){
      const el=document.createElement('b'),n=H[id];
      const used=state.lake.searched.includes(+id);
      el.className='portPin '+(used?'spent':state.lake.low?'sand':'');
      el.textContent=(used?'– ':state.lake.low?'✦ ':'⚓ ')+portNames[id];
      labels.append(el);pins.push([el,{x:n.x,y:n.y-66}]);
    }
    placeLabels();
    decor?.update(state);
    const paths=dry?duneRoads(D,climate.phase):lake&&state.lake?.low?[...D.links,...D.crossings]:D.links;
    ctx.drawImage(art[dry?'sertao':lake?'lago-noite':'mapa'],-40,-35,1340,920);
    ctx.fillStyle=dry?(climate.night?'#1014458e':climate.stage===2?'#a0380b34':'#40190724'):lake?'#060e3033':'#031c2099';ctx.fillRect(-40,-35,1340,920);
    if(lake){
      const low=state.lake?.low;
      ctx.save();ctx.translate(630,425);ctx.scale(1.66,1);
      const water=ctx.createRadialGradient(0,0,0,0,0,202);
      water.addColorStop(0,'#fffffa88');water.addColorStop(.27,'#2feaff0b');
      water.addColorStop(.55,low?'#efb472e0':'#19b5fa40');
      water.addColorStop(.78,low?'#c2875b8c':'#1757a222');water.addColorStop(1,'#08295f00');
      disk(0,0,202,water);
      ctx.restore();
      if(!flower.hidden){
        ctx.save();ctx.setLineDash([5,6]);ctx.strokeStyle='#e4cdff';ctx.lineWidth=4;
        for(const id of [77,78,79,80]){
          const node=H[id];ctx.beginPath();ctx.moveTo(630,425);ctx.lineTo(node.x,node.y);ctx.stroke();
        }
        ctx.restore();
        ctx.save();ctx.translate(630,425);ctx.lineWidth=1.5;ctx.strokeStyle='#fff6d8';
        for(let j=0;j<16;j++){
          ctx.rotate(Math.PI/8);
          ctx.fillStyle=j%2?'#9d7edb':'#f8bdff';
          ctx.beginPath();ctx.ellipse(0,-35,9,j%2?17:22,0,0,Math.PI*2);ctx.fill();ctx.stroke();
        }
        ctx.restore();
      }
    }
    if(dry)for(const k of Object.keys(D.dunes)){
      const {x,y}=H[k],g=ctx.createRadialGradient(x,y,20,x,y,106);
      g.addColorStop(0,'#ffcd72');g.addColorStop(.6,'#ec9d51f5');g.addColorStop(1,'#cd762900');
      ctx.fillStyle=g;ctx.fillRect(x-106,y-106,212,212);
      ctx.save();ctx.translate(x,y);ctx.rotate(-.36);
      for(let i=-65;i<66;i+=6){
        ctx.strokeStyle=i%18?'#ffe0a188':'#a1532544';ctx.lineWidth=i%18?1:3;
        ctx.beginPath();ctx.moveTo(-71,i);ctx.bezierCurveTo(-10,i-35,20,i+30,70,i);ctx.stroke();
      }
      ctx.restore();
    }
    ctx.save();
    for(const l of paths){
      if(l.type==='rota-normal')continue;
      const a=H[l.a],b=H[l.b],x=(a.x+b.x)/2,y=(a.y+b.y)/2;
      const pool=ctx.createRadialGradient(x,y,0,x,y,82);
      const shade=l.type==='rota-agua'?'#007ba7':l.type==='rota-escuridao'?'#542083':'#41842d';
      pool.addColorStop(0,shade+'7d');pool.addColorStop(1,shade+'00');
      ctx.fillStyle=pool;ctx.fillRect(x-82,y-82,164,164);
    }
    ctx.restore();
    // A vitória-régia ocupa o reflexo enquanto o acesso à guardiã está fechado.
    if(lake&&flower.hidden){
      ctx.save();ctx.translate(630,425);ctx.scale(1,.87);
      const halo=ctx.createRadialGradient(0,0,9,0,0,69);
      halo.addColorStop(0,'#fff9d8');halo.addColorStop(.56,'#71fcffad');halo.addColorStop(1,'#8bdfff00');
      disk(0,0,69,halo);
      for(let j=0;j<3;j++){
        ctx.beginPath();ctx.ellipse(0,4,42+j*10,33+j*7,0,j,5+j);ctx.strokeStyle='#c5ffffbd';ctx.lineWidth=1.4;ctx.stroke();
      }
      for(const [x,y,r,a] of [[-32,11,16,2],[33,-6,13,5],[15,18,12,0],[-5,0,29,3]]){
        ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,r,a,a+5.89);ctx.closePath();
        ctx.fillStyle='#07676e';ctx.strokeStyle='#75ebcf';ctx.fill();ctx.stroke();
      }
      ctx.shadowBlur=9;ctx.shadowColor='#fff2db';
      for(let layer=0;layer<2;layer++){
        const size=layer?20:32,petal=ctx.createLinearGradient(0,0,0,-size);
        petal.addColorStop(0,'#ffe7a1');petal.addColorStop(.5,layer?'#fff6fd':'#ee8cec');petal.addColorStop(1,'#ffffff');
        ctx.fillStyle=petal;ctx.rotate(.26);
        for(let j=0;j<12;j++){
          ctx.rotate(TAU/12);ctx.beginPath();ctx.moveTo(0,0);
          ctx.quadraticCurveTo(-12,-size*.54,0,-size);ctx.quadraticCurveTo(12,-size*.54,0,0);ctx.fill();
        }
      }
      disk(0,0,7,'#ffc443','#ffffcf',2);ctx.restore();
    }
    const here=state.seats.find(q=>q.id===state.me)?.pos;
    ctx.lineCap='round';
    for(const l of paths){
      const a=H[l.a],b=H[l.b],x=(a.x+b.x)/2,y=(a.y+b.y)/2;
      if(l.buried){
        ctx.save();ctx.strokeStyle='#ffd37d';ctx.lineWidth=6;ctx.setLineDash([2,9]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.restore();
        disk(x,y,13,'#783617','#ffbf71',2);label('×',x,y,'#ffefaf',24);continue;
      }
      const nearby=l.a===here||l.b===here;
      if(l.ford||l.ghost)ctx.setLineDash([11,8]);
      if(nearby){ctx.shadowColor='#7affd5';ctx.shadowBlur=14}
      const line=l.drift&&!l.ghost?'#ffae37':l.ghost?'#90ffff':dry&&l.type==='rota-normal'?'#ffdd93':lake&&l.ford?'#ffcc66':lake&&l.type==='rota-normal'?'#c7daff':pathColor[l.type];
      if(l.ghost){ctx.shadowBlur=18;ctx.shadowColor='#5affff'}
      if(l.ford){ctx.shadowColor='#ffb330';ctx.shadowBlur=14}
      for(const [c,t] of [[lake?'#080e2a':'#10160e',nearby?16:12],[line,nearby?10:6],...(nearby?[['#ffffda',3]]:[])]){
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineWidth=t;ctx.strokeStyle=c;ctx.stroke();
        if(l.ford||l.ghost)ctx.setLineDash([7,12]);
      }
      ctx.shadowBlur=0;ctx.setLineDash([]);
      if(l.gate!=='sem-bloqueio'){
        disk(x,y,18,'#16161b','#ffc55e',2);ctx.drawImage(art[l.gate],x-17,y-17,34,34);
      }else if(!nearby&&l.type!=='rota-normal'){
        disk(x,y,11,'#092328',pathColor[l.type],2);label('2',x,y+1,pathColor[l.type],15);
      }
    }
    for(const node of D.houses){
      const {id,x,y,icon}=node,r=D.dunes?.[id]?33:icon==='santuario'?38:icon==='casa-neutra'?23:30;
      const path=state.paths.find(l=>l.to===id);
      const tag=marks?.[id],tone=tag&&({free:'#60ffb4',action:'#ffd254',fight:'#ff655a'})[tag.kind];
      const mark=tone||(marks?'#625e4e':sel===id?'#fff':path&&!path.locked?'#77ffbc':state.goals.includes(id)?'#ffcf54':icon==='batalha-obrigatoria'?'#ff825c':'#c99951');
      if(tag||sel===id||!marks&&(path||state.goals.includes(id))){
        ctx.save();ctx.shadowBlur=16;ctx.shadowColor=mark;
        disk(x,y,r+5,'#051311',mark,path||sel===id?3:1);
        ctx.restore();
      }
      disk(x,y+4,r+3,lake?'#242049':'#0c1713',lake?'#101127':'#101710',3);
      disk(x,y,r+1,'#092920',mark,tag?7:sel===id||path&&!marks?5:2);
      ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();ctx.drawImage(art[icon],x-r,y-r,2*r,2*r);ctx.restore();
      if(dry&&D.wells[id]){
        const wet=climate.springs.includes(id);
        disk(x,y,30,wet?'#03536b':'#623721',wet?'#95ffff':'#f7c491',3);
        ctx.fillStyle=wet?'#94ffff':'#d39765';ctx.beginPath();
        ctx.moveTo(x,y-22);ctx.bezierCurveTo(x-47,y+28,x+47,y+28,x,y-22);ctx.fill();
        if(!wet){ctx.strokeStyle='#ffdfb2';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-17,y+17);ctx.lineTo(x+17,y-17);ctx.stroke()}
      }
      if(dry&&D.dunes[id]){
        const city=climate.city===id;
        disk(x,y,r,city?'#05334b':'#74391d',city?'#8affff':'#ffec92',3);
        ctx.save();ctx.beginPath();ctx.arc(x,y,r-3,0,TAU);ctx.clip();
        const img=art.c97;
        ctx.drawImage(img,0,img.height*.07,img.width,img.width,x-r,y-r,2*r,2*r);
        ctx.restore();
      }else if(dry&&icon==='casa-neutra'){
        disk(x,y,r,'#692e1d','#ffa35e',2);
        ctx.strokeStyle='#ffe59a';ctx.lineCap='round';ctx.lineWidth=5;ctx.beginPath();
        ctx.moveTo(x,y+14);ctx.lineTo(x,y-14);ctx.moveTo(x-10,y-5);ctx.lineTo(x-10,y+4);
        ctx.lineTo(x,y+4);ctx.moveTo(x+9,y-10);ctx.lineTo(x+9,y-1);ctx.lineTo(x,y-1);ctx.stroke();
      }
      if(flat&&state.goals.includes(id)){disk(x+20,y-22,15,'#ffdf7c','#59371b');label('?',x+20,y-21,'#3d210a',24);}
      if(state.piles[id]===0){disk(x,y,r,'#041715aa');label('–',x,y);}
      if(marks&&!tag&&id!==mine().pos)disk(x,y,r,'#01151283');
      if(!marks&&path){disk(x-20,y+19,14,path.locked?'#ab3324':'#73efbd','#082b21');label(path.locked?'×':path.cost,x-20,y+20,path.locked?'white':'#07251f');}
    }
    for(const [i,q] of state.seats.entries()){
      const {x,y}=H[q.pos];const group=state.seats.filter(v=>v.pos===q.pos);
      const offset=(group.indexOf(q)-(group.length-1)/2)*30;
      if(q.id===state.me){
        ctx.save();ctx.shadowBlur=18;ctx.shadowColor='#ffe47c';
        disk(x+offset,y+8,31,'#fff2894d','#fff3ab',4);
        ctx.restore();
      }
      if(state.prestige?.players.some(p=>p.id===q.id&&p.total>=state.prestige.target)){
        ctx.save();ctx.shadowColor='#ffbf28';ctx.shadowBlur=20;
        disk(x+offset,y+8,33,'#ffcc4266','#fff3a9',5);ctx.restore()
      }
      disk(x+offset,y+8,23,'#09151996',color[q.pawn],4);
      if(flat)ctx.drawImage(token(q),x+offset-25,y-59,50,72);
      else {
        const {figure,base}=state.players[i].cosmetics||{},old=models[q.pawn];
        if(!old||old.costume!==figure||old.pedestal!==base){
          old?.release();
          const pawn=figurine(q.pawn,figure,base);
          pawn.visible=false;
          models[q.pawn]=pawn;
          scene.add(pawn);
        }
        const m=models[q.pawn],to=new T.Vector3(x+offset,2,y+5);
        m.trailSkin=state.players[i].cosmetics?.trail;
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
    placeLabels();dirty=true;
  }
  function draw(now){
    if(disposed||!box.isConnected)return;
    requestAnimationFrame(draw);
    if(!state||!w||!h||!visible||document.hidden)return;
    if(cameraMove){
      const {from,to,start}=cameraMove;
      const t=quiet()?1:clamp((now-start)/360,0,1),u=t*t*(3-2*t);
      [dx,dy,zoom,tilt]=from.map((v,i)=>v+(to[i]-v)*u);
      if(t===1){[dx,dy,zoom,tilt]=to;cameraMove=null;}
      frame();
    }
    if(!moving && !dirty && document.querySelector('dialog[open]'))return;
    if(box.parentElement.querySelector('.ring3d'))return;
    const still=quiet();
    if(!dirty&&(flat||(!moving&&(still||now-last<(w<760?62:40)))))return;
    if(!still)elapsed+=Math.min(100,now-last)/1000;
    moonTime.value=elapsed;
    last=now;
    dirty=false;
    if(flat){
      flat.setTransform(2,0,0,2,0,0);flat.clearRect(0,0,w,h);flat.translate(w/2,h/2);flat.scale(scale,scale);flat.drawImage(board,-40-dx,-35-dy,1340,920);
      if(down?.pawn&&down.moved)flat.drawImage(token(mine()),down.x-dx-30,down.y-dy-78,60,84);
      return;
    }
    if(still||now>=moving)moving=0;
    decor.tick(elapsed,still);
    nature.wildlife(elapsed);dunes?.(elapsed,state.desert,still);
    for(const [id,m] of models.entries())if(m?.visible){
      if(still)m.userData.start=-2000;
      nature.animate(m,id,now,still);
      if(down?.pawn&&down.moved&&id===mine().pawn){
        m.position.set(down.x,10,down.y);m.scale.multiplyScalar(1.12);
      }
    }
    nature.finish();
    renderer.render(scene,cam);
    climateLayer(state,elapsed,w,h,dx,dy,scale,tilt,still,!!marks||!!down);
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
      (valid?'':'Faltam passos · ')+trip.cost+(trip.cost===1?' passo':' passos')+(stop&&stop.to!==n.id?' no total · '+segment.cost:'')+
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
    // Marque o sentido de cada travessia mesmo com a câmera inclinada.
    pen.setLineDash([]);
    for(const [i,k] of route.entries()){
      const a=H[i?route[i-1]:start],b=H[k];
      const vx=(b.x-a.x)*scale,vy=(b.y-a.y)*scale*tiltFactor();
      if(Math.hypot(vx,vy)<26)continue;
      pen.save();pen.translate(w/2+(a.x-dx)*scale+vx*.58,h/2+(a.y-dy)*scale*tiltFactor()+vy*.58);
      pen.rotate(Math.atan2(vy,vx));pen.beginPath();
      pen.moveTo(-4,-5);pen.lineTo(4,0);pen.lineTo(-4,5);
      pen.lineWidth=6;pen.strokeStyle='#183229';pen.stroke();
      pen.lineWidth=3;pen.strokeStyle='#fff3b0';pen.stroke();pen.restore();
    }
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
    touches.clear();pinch=null;
    hideTip();
    if(!down)return;
    if(down.temporary){marks=null;paint();}
    const id=down.id;down=undefined;hoverHouse=undefined;
    marker.hidden=hint.hidden=true;canvas.style.cursor='';dirty=true;
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  }
  const span=()=>{
    const [a,b]=[...touches.values()];
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,length:Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))};
  };
  canvas.onpointerdown=e=>{
    hideTip();
    if(!state)return;
    cameraMove=null;
    if(e.pointerType==='touch'){
      if(touches.size>=2)return;
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      canvas.setPointerCapture(e.pointerId);
      if(touches.size===2){
        const center=span();
        pinch={zoom,length:center.length,point:position({clientX:center.x,clientY:center.y})};
        down=undefined;hoverHouse=undefined;marker.hidden=hint.hidden=true;dirty=true;
        return;
      }
    }
    if(down||!state||!e.isPrimary||e.button!==0)return;
    const [x,y]=position(e);
    down={id:e.pointerId,startX:e.clientX,startY:e.clientY,dx,dy,pawn:onPawn(x,y),serial:state.serial};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch){
      if(touches.size===2){
        const center=span();
        zoomAt(center.x,center.y,pinch.point,clamp(pinch.zoom*center.length/pinch.length,1,4));
      }
      return;
    }
    if(cameraMove)return;
    if(!down){readHouse(e);if(state)canvas.style.cursor=onPawn(...position(e))?'grab':'move';return}
    if(down.id!==e.pointerId)return;
    const sx=e.clientX-down.startX,sy=e.clientY-down.startY;
    if(!down.moved&&Math.hypot(sx,sy)<6)return;
    down.moved=true;
    if(down.pawn){
      if(!canWalk())return cancelPointer();
      if(!marks&&roadMarks){down.temporary=true;marks=roadMarks(true);paint();}
      canvas.style.cursor='grabbing';movePawn(...position(e));return;
    }
    dx=down.dx-sx/scale;dy=down.dy-sy/scale/tiltFactor();frame();
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(touches.delete(e.pointerId)&&!touches.size)pinch=null;
    if(down?.id===e.pointerId)cancelPointer();
  };
  canvas.onpointerup=e=>{
    touches.delete(e.pointerId);
    if(pinch){if(!touches.size)pinch=null;return;}
    if(!down||down.id!==e.pointerId)return;
    const {moved,pawn,serial}=down,[x,y]=position(e),n=target(x,y),r=canvas.getBoundingClientRect();
    cancelPointer();
    if(!moved){if(pawn&&toggleRoads)toggleRoads();else if(n)pick(n.id);return}
    if(!pawn||!canWalk()||serial!==state.serial||!n||n.id===mine().pos)return;
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)walk(n.id);
  };
  const escape=e=>{if(e.key==='Escape')cancelPointer()};
  window.addEventListener('keydown',escape);
  window.addEventListener('blur',cancelPointer);
  function zoomAt(x,y,point,level){
    cameraMove=null;zoom=level;frame();
    const after=position({clientX:x,clientY:y});
    dx+=point[0]-after[0];dy+=point[1]-after[1];frame();
  }
  function control(key,id){
    if(!state)return;
    cancelPointer();
    let [x,y,z,t]=cameraMove?.to??[dx,dy,zoom,tilt];
    if(key==='home'){x=630;y=425;z=1;}
    if(key==='tilt'){
      t=t>.9?.79:.98;
      const b=box.parentElement.querySelector('[data-cam="tilt"]');
      b.textContent=t>.9?'Inclinar':'Vista aérea';
      b.setAttribute('aria-pressed',String(t>.9));
    }
    if(key==='focus'||key==='visit'){
      const n=H[key==='focus'?mine().pos:id];
      if(!n)return;
      x=n.x;y=n.y;z=key==='focus'?2.35:Math.max(z,1.85);
    }
    if(key==='+'||key==='-')z=clamp(z*(key==='+'?1.32:1/1.32),1,4);
    cameraMove={from:[dx,dy,zoom,tilt],to:[x,y,z,t],start:performance.now()};
    dirty=true;
  }
  canvas.onwheel=e=>{
    if(e.ctrlKey||e.metaKey||!state||down||pinch)return;
    const level=clamp(zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-140,140)*.0028),1,4);
    if(level===zoom)return;
    e.preventDefault();hideTip();
    zoomAt(e.clientX,e.clientY,position(e),level);
  };
  const motion=new MutationObserver(()=>{dirty=true});
  motion.observe(document.body,{attributes:true,attributeFilter:['class']});
  const view=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true});
  view.observe(box);
  const obs=new ResizeObserver(resize);obs.observe(box);resize();requestAnimationFrame(draw);
  async function animateRoute(journey,onStep){
    cancelPointer();marks=null;cameraMove=null;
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
  return {control,animateRoute,flat:!!flat,update(s,i,highlights=null){
    if((down&&down.serial!==s.serial)||(pinch&&state?.serial!==s.serial))cancelPointer();
    state=s;sel=i;marks=highlights;
    const k=JSON.stringify([s.turn,s.serial,i,!!marks,s.players.map(q=>q.cosmetics)]);if(k===stamp)return;hideTip();stamp=k;paint();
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
