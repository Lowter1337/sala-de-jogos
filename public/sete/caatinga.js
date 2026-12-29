import * as T from './three.js';

// Compartilha as geometrias. As margens das trilhas e as casas ficam livres.
export function caatinga(scene,ground,key,sky,sites){
  let seed=31992;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const groups={},stamp=new T.Object3D();
  function part(k,c,x,y,z,w,h,d,turn=0,lean=0){
    stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.rotation.set(0,turn,lean);stamp.updateMatrix();
    (groups[k]??=[]).push([stamp.matrix.clone(),new T.Color(c)]);
  }
  const spots=[];
  for(let i=0;i<1900;i++){
    const x=rand()*1330-35,z=rand()*894-20;
    const {height:y,distance}=ground(x,z);
    if(distance<46||ground(x,z-26).distance<34||spots.some(([a,b])=>Math.hypot(a-x,b-z)<41))continue;
    spots.push([x,z]);
    const f=rand(),a=rand()*6.28;
    if(f<.31){
      const h=25+rand()*27;
      const stalk=(u,v,height,r)=>{
        part('stem',0x307955,u,v+height/2,z,r,height,r);
        part('bud',0x74a94b,u,v+height,z,r,r,r);
        part('stem',0x9dba56,u-1,v+height/2,z+r*.87,.56,height,.56);
      };
      stalk(x,y-3,h,4);
      for(const side of [-1,1]){
        const v=y+h*(.22+.2*rand());
        part('stem',0x397f4b,x+side*6,v,z,3,13,3,0,Math.PI/2);
        stalk(x+side*12,v-2,h*.45,3);
      }
      if(rand()<.5)part('bud',0xffb147,x,y+h+2,z,3,4,3);
    }else if(f<.63){
      const n=2+Math.floor(rand()*3),size=15+rand()*12;
      for(let j=0;j<n;j++){
        const width=size*(1-j*.11);
        part('mesa',[0x873722,0xa74a29,0xc66030,0xe5974b][j],x,y-4+j*7,z,width,11,width*.74,a);
      }
      part('mesa',0xf6ae61,x,y-3+n*7,z,size*(1-n*.12),3,size*.65,a);
    }else if(f<.69){
      part('wall',0xfadec1,x,y+3,z,25,16,18);
      for(const s of [-1,1])part('wall',0xb7431c,x+s*7,y+14,z,17,4,23,0,-s*.46);
      part('wall',0x6e331c,x,y+2,z+9.2,6,12,1);
      for(const s of [-1,1])part('lamp',0xffc053,x+s*8,y+6,z+9.6,4,5,1);
    }else{
      part('stem',0x512920,x,y+5,z,2,24,2);
      const yellow=rand()<.58;
      for(let j=0;j<6;j++){
        const b=a+j*1.05;
        part('bud',yellow?[0xf09917,0xffce41,0xffe487][j%3]:[0x80722d,0x938a40,0x8e963f][j%3],
          x+Math.sin(b)*8,y+14+rand()*5,z+Math.cos(b)*8,9,8,10);
      }
    }
  }
  const geo={stem:()=>new T.CylinderGeometry(.86,1,1,8),bud:()=>new T.IcosahedronGeometry(1,1),
    mesa:()=>new T.CylinderGeometry(.87,1,1,7),wall:()=>new T.BoxGeometry(),lamp:()=>new T.BoxGeometry()};
  let lamps;
  for(const [k,parts] of Object.entries(groups)){
    const m=new T.InstancedMesh(geo[k](),k==='lamp'?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),parts.length);
    parts.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)});
    scene.add(m);if(k==='lamp')lamps=m;
  }
  const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({transparent:true,opacity:.8,depthWrite:false}),104);
  dust.frustumCulled=false;scene.add(dust);
  const to=new T.Color(),ambient=new T.Color();
  // Sculpt a tapered dune crest on each side of the landing.
  const sand=new T.MeshLambertMaterial({color:0xe59949,transparent:true,opacity:.63,depthWrite:false});
  const wisps=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({color:0xffdf87}),sites.length*36);
  wisps.frustumCulled=false;scene.add(wisps);
  for(const n of sites)for(const sign of [-1,1]){
    const geo=new T.PlaneGeometry(96,65,26,18),v=geo.attributes.position;
    geo.rotateX(-Math.PI/2);
    for(let i=0;i<v.count;i++){
      const u=v.getX(i),w=v.getZ(i),x=n.x+sign*52+u,z=n.y+sign*33+w;
      const extent=Math.max(0,1-(u/48)**2)*Math.max(0,1-(w/32.5)**2);
      const ridge=w+Math.sin(u*.049)*10;
      const y=extent*(11+22*Math.exp(-Math.abs(ridge)/(ridge<0?21:8))+1.4*Math.cos(ridge*1.3));
      v.setXYZ(i,x,Math.max(0,Math.min(1,(ground(x,z).distance-12)/12,(Math.hypot(x-n.x,z-n.y)-37)/10))*y*1.3-1.2,z);
    }
    geo.computeVertexNormals();scene.add(new T.Mesh(geo,sand));
  }
  const ruins=new T.Group();scene.add(ruins);
  const wall=new T.MeshLambertMaterial({color:0xffdda3}),roof=new T.MeshLambertMaterial({color:0xae4024}),azure=new T.MeshBasicMaterial({color:0x54ffff});
  function block(mat,x,y,z,w,h,d,tilt=0){
    const b=new T.Mesh(new T.BoxGeometry(w,h,d),mat);b.position.set(x,y,z);b.rotation.z=tilt;ruins.add(b);
  }
  for(const [x,z,w,h] of [[-30,-4,17,19],[-14,2,12,36],[0,0,18,22],[14,2,12,36],[30,-4,16,15]]){
    block(wall,x,h/2,z,w,h,14);
    for(const s of [-1,1])block(roof,x+s*w*.25,h+1,z,w*.65,3,17,-s*.5);
    block(azure,x,h*.68,z+7.3,4,7,1);
  }
  block(roof,0,30,0,2,12,2);block(roof,0,32,0,8,2,2);
  let night,phase,shift=-10;
  return (time,climate,still)=>{
    if(!climate)return;
    const dark=climate.night;
    if(phase!==climate.phase){
      if(phase!=null&&!still)shift=time;
      phase=climate.phase;
    }
    const wind=still?0:Math.max(0,1-(time-shift)/3);
    const city=sites.find(n=>n.id===climate.city);
    ruins.visible=!!city;
    if(city){
      const sx=city.x>1050?-1:1;
      ruins.position.set(city.x+sx*62,11-wind*30,city.y-32);
      ruins.rotation.y=-sx*.31;
    }
    wisps.material.color.set(dark?0x91ffff:0xffe49c);
    sites.forEach(({x,y},j)=>{
      for(let i=0;i<36;i++){
        const t=still?0:time,h=(i/36+t*.38)%1,a=i*2.4+t*(1.9+wind*4)+j;
        const radius=9+h*15+wind*26;
        stamp.position.set(x+Math.cos(a)*radius+39,8+h*(39+wind*40),y-9+Math.sin(a)*radius*.6);
        stamp.rotation.set(0,-a+Math.PI/2,0);
        stamp.scale.set(dark?1.8:4+wind*5,1.1,1.2);stamp.updateMatrix();wisps.setMatrixAt(j*36+i,stamp.matrix);
      }
    });
    wisps.instanceMatrix.needsUpdate=true;
    if(!!dark!==night||still){
      to.set(dark?0x889eff:0xffe5ae);ambient.set(dark?0x92b7ff:0xfff1df);
      if(night===undefined||still){key.color.copy(to);sky.color.copy(ambient)}
      night=dark;
      if(lamps)lamps.visible=dark;
      dust.material.color.set(dark?0x9affff:0xffdc90);
    }
    key.color.lerp(to,.11);sky.color.lerp(ambient,.11);
    key.intensity=dark?1.55:2;sky.intensity=dark?1.6:1.92;
    dust.count=dark?104:climate.stage===2?92:34;
    for(let i=0;i<dust.count;i++){
      const x=(i*281+time*(dark?5:41))%1320-30,z=10+(i*101)%827+9*Math.sin(time+i);
      stamp.position.set(x,34+18*Math.cos(i*3+time),z);
      stamp.rotation.set(0,0,0);stamp.scale.setScalar(1.6+1.22*Math.sin(i+time*1.8));
      if(!dark)stamp.scale.x*=2;
      stamp.updateMatrix();dust.setMatrixAt(i,stamp.matrix);
    }
    dust.instanceMatrix.needsUpdate=true;
  };
}
