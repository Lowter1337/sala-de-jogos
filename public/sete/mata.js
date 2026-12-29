import * as T from './three.js';
const {sin,cos,PI}=Math, tau=2*PI;
const clamp=x=>Math.max(0,Math.min(1,x));

const streamX=z=>1263+14*cos(z*.029)*(1-clamp((z-700)/70))+17*clamp((z-700)/70)-30*Math.exp(-(((z-630)/110)**2));
const streamZ=x=>778-24*sin((x+40)/55)+56*clamp((x-90)/90)+62*clamp((x-220)/110);
export function bank(x,z){
  const left=x<330?Math.abs(z-streamZ(x)):Infinity;
  return Math.min(left,Math.abs(x-streamX(z)));
}
function rivers(scene,H,links,time){
  const pos=[],uv=[],idx=[];
  for(const l of links.filter(l=>l.type==='rota-agua')){
    const a=H[l.a],b=H[l.b],x=b.x-a.x,z=b.y-a.y,L=Math.hypot(x,z);
    const radius=h=>h.icon==='santuario'?41:h.icon==='casa-neutra'?26:33;
    const r=l.gate==='sem-bloqueio'?13:21;
    for(const [start,end] of [[radius(a),L/2-r],[L/2+r,L-radius(b)]]){
      if(end<=start)continue;
      const n=Math.ceil((end-start)/5);
      for(let i=0;i<=n;i++){
        const t=i/n,d=start+t*(end-start),k=pos.length/3;
        for(const side of [-1,1]){
          const w=side*(8+3*sin(PI*t))+2*sin(t*tau);
          pos.push(a.x+(d*x-w*z)/L,1.1,a.y+(d*z+w*x)/L);
          uv.push(d,side);
        }
        if(i)idx.push(k-2,k-1,k,k,k-1,k+1);
      }
    }
  }
  // Two continuous streams along the outer banks, away from playable trails.
  for(const right of [true,false]){
    const length=right?920:370;
    for(let d=0;d<=length;d+=5){
      const z=right?d-35:streamZ(d-40),x=right?streamX(z):d-40;
      const width=((right?14:19)+4*sin(d*.04))*(right?1:clamp((885-z)/23)),k=pos.length/3;
      for(const s of [-1,1]){
        pos.push(x+(right?s*width:0),1.5,z+(right?0:s*width));
        uv.push(right?d:-d,s);
      }
      if(d)idx.push(k-2,k-1,k,k-1,k+1,k);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const water=new T.ShaderMaterial({uniforms:{time},side:T.DoubleSide,
    vertexShader:`uniform float time; varying vec2 flow;
      void main(){flow=uv;vec3 p=position;p.y+=.55*sin(uv.x*.45-time*4.+uv.y);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float time; varying vec2 flow;
      void main(){
        float s=flow.x-time*13., y=flow.y;
        float wave=sin(s*.32+3.*y+sin(y*5.+time))+sin(s*.6-y*4.);
        vec3 c=mix(vec3(.003,.12,.27),vec3(.03,.82,.87),.46+.18*wave+.24*abs(y));
        c+=vec3(.67,.86,.87)*smoothstep(1.31,1.91,wave);
        c=mix(c,vec3(.01,.13,.15),smoothstep(.74,1.,abs(y)));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`});
  scene.add(new T.Mesh(g,water));
}

// Build the canopy once. All foliage shares one wind uniform.
function trees(scene,ground,time,sites,lake){
  let seed=171;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const dummy=new T.Object3D(),wood=[],leaves=[],fronds=[],centers=[];
  function place(batch,c,x,y,z,w,h,d,az=0,lean=0){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
    dummy.rotation.set(0,az,lean,'YXZ');dummy.updateMatrix();
    batch.push([dummy.matrix.clone(),new T.Color(c)]);
  }
  for(let i=0;i<7800;i++){
    let x=-24+rand()*1308,z=-19+rand()*888;
    const rim=i<320;
    if(rim){
      if(i%4<2)x=i%2?1280:-20;
      else z=i%2?864:-17;
    }
    const h=(rim?30:17)+rand()*(rim?32:34),w=h*.42;
    const {height:y,distance}=ground(x,z);
    if(lake&&(Math.hypot((x-630)/354,(z-425)/201)<1||(!rim&&i%4!==0)))continue;
    if([[1075,379,61],[412,600,43],[1260,194,39],[193,222,15],[748,348,25]].some(([a,b,r])=>Math.hypot(x-a,z-b)<r+w)||bank(x,z)<15+w*.65||distance<26+w||ground(x,z-(h+y)*.78).distance<26+w||
      sites.some(([u,v])=>Math.hypot(x-u,z-v)<32+w)||
      centers.some(([u,v,r])=>Math.hypot(x-u,z-v)<(w+r)*.86))continue;
    centers.push([x,z,w]);
    const palm=rand()<.42;
    place(wood,0x744123,x,y+h*.34-5,z,h*.071,h*.76+10,h*.071);
    if(palm){
      for(let j=0;j<9;j++){
        const a=j*2.4;
        for(let k=0;k<3;k++){
          const r=w*(.3+.43*k);
          place(fronds,[0x247f42,0x50a335,0x96c63b][k],x+cos(a)*r,y+h*(.77+.08*(j%3)-.07*(k-1)**2),z-sin(a)*r,w*.42,w*.085,w*.23,a,.69-k*.64);
        }
      }
    }else{
      const palette=lake?[[0x053f50,0x166c76,0x42b69d],[0x172e4f,0x345e8b,0x6299bd],[0x1a3656,0x285f69,0x72bf9b],[0x723268,0xc95bb5,0xf8b2ce],[0x533488,0x9464d2,0xcda9fe]]:[[0x084233,0x147357,0x4fac64],[0x164626,0x388538,0x92bc42],[0x0d493d,0x187d6b,0x55ad77],[0x7c3420,0xeb8624,0xffcb37],[0x702b4b,0xc24b76,0xff8caa]];
      const colors=palette[rand()<.095?3+Math.floor(rand()*2):Math.floor(rand()*3)];
      place(leaves,colors[0],x,y+.53*h,z,w,w*.73,w);
      for(let j=0;j<5;j++){
        const a=j*2.4;
        place(leaves,colors[j===4?2:1],x+(j===4?0:cos(a)*w*.53),y+h*(j===4?.85:.63+rand()*.12),z+(j===4?0:sin(a)*w*.53),w*.72,w*.55,w*.66,a);
      }
    }
  }
  for(const [list,geo] of [[wood,new T.CylinderGeometry(.7,1.3,1,6)],[leaves,new T.DodecahedronGeometry(1)],[fronds,new T.OctahedronGeometry(1)]]){
    const mat=new T.MeshLambertMaterial({flatShading:true});
    if(list!==wood)mat.onBeforeCompile=s=>{
      s.uniforms.breeze=time;
      s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <project_vertex>',`
        vec4 world=instanceMatrix*vec4(transformed,1.);
        world.x+=1.65*sin(breeze*1.8+world.z*.034+world.x*.019+world.y*.04);
        vec4 mvPosition=modelViewMatrix*world;
        gl_Position=projectionMatrix*mvPosition;`);
    };
    const mesh=new T.InstancedMesh(geo,mat,list.length);
    list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
    scene.add(mesh);
  }
}

function batch(scene,n,lit){
  const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),lit?new T.MeshLambertMaterial():new T.MeshBasicMaterial(),n);
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
  const pose=new T.Object3D(),base=new T.Object3D(),color=new T.Color();
  let i=0;
  return {
    origin(x,y,z,angle=0,size=1){
      base.position.set(x,y,z);base.rotation.y=angle;base.scale.setScalar(size);base.updateMatrix();
    },
    piece(c,x,y,z,w,h=w,d=w,angle=0){
      pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.z=angle;
      pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix.premultiply(base.matrix));mesh.setColorAt(i++,color.set(c));
    },
    flush(){
      mesh.count=i;mesh.visible=i>0;i=0;
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
    }
  };
}

export function forest(scene,H,links,ground,lake=false,dry=false){
  const time={value:0},sites=lake?[[132,126],[237,732],[1131,765],[1028,95],[88,672]]:[[432,523],[815,308],[1104,477],[1181,640],[85,821]];
  if(!dry){rivers(scene,H,links,time);trees(scene,ground,time,sites,lake)}
  const vista=dry?null:landscape(scene,ground,lake);
  const animals=batch(scene,180,true),{origin,piece}=animals;
  const trail=batch(scene,100,false);
  function wildlife(t){
    time.value=t;if(dry)return;vista(t);
    for(const [i,[x,z]] of sites.entries()){
      const phase=t*.45+i*3;
      for(let j=0;j<2;j++){
        const u=x+sin(phase)*19-j*24*cos(phase),v=z+13*cos(phase)+j*21;
        const y=ground(u,v).height;
        origin(u,y,v,Math.atan2(13*sin(phase),19*cos(phase)),j?.65:1.15);
        const bob=2*sin(t*2+i);
        piece(0x9d5629,0,12,0,17,10,10);
        piece(0xcd8040,13,16+bob,0,10,9,8);
        piece(0x67341c,20,14+bob,0,5,5,7);
        piece(0x21191a,24,16+bob,0,2,2,4);
        for(const s of [-1,1]){
          piece(0x542812,10,23+bob,s*5,2,3,2);
          piece(0x151215,16,19+bob,s*6.6,1.6);
          for(const k of [-1,1])piece(0x66371e,9*k,5,s*5,3,7,3,.38*sin(t*5)*k*s);
        }
      }
    }
    // Macaws circle above the clearings.
    for(let i=0;i<5;i++){
      const [x,z]=sites[i],a=t*.73+i*2,b=sin(t*7+i);
      origin(x+cos(a)*77,79+6*b,z+47*sin(a)+(i===4?8:58),Math.atan2(-47*cos(a),-77*sin(a)));
      const red=i%2?0xffa40a:0xe52916;
      piece(red,0,0,0,12,6,6);piece(red,9,3,0,6,6,6);
      piece(0xffefd8,13,3,0,3,4,5);piece(0x171723,16,2,0,3,4,3);
      piece(0x1457ce,-16,0,0,14,2,4);
      for(const s of [-1,1]){
        piece(0x101418,12,4,s*4.6,1.25);
        piece(0xffd83d,0,b*5,s*9,8,3,8);
        piece(0x1272e7,-3,b*12,s*(20-4*b*b),7,3+5*Math.abs(b),9);
      }
    }
    animals.flush();
  }
  function animate(m,id,now,quiet){
    const {from,to,start,duration}=m.userData;
    const f=quiet?1:clamp((now-start)/duration),p=f*f*(3-2*f),a=f*tau;
    m.position.lerpVectors(from,to,p);m.rotation.set(0,-.25,0);m.scale.setScalar(1);
    m.perform(quiet?0:time.value,duration<400?0:f);
    if(f===1||duration<400)return;
    const dx=to.x-from.x,dz=to.z-from.z,len=Math.hypot(dx,dz)||1;
    const amp=sin(f*PI),wave=sin(a*2)*amp;
    const sway=v=>{m.position.x+=v*dz/len;m.position.z-=v*dx/len};
    if(id===0){
      m.position.y+=58*amp;m.rotation.z=.33*wave;
    }else if(id===1){
      sway(14*wave);m.position.y+=amp*10;m.rotation.z=wave*.36;m.rotation.y+=.58*wave;
    }else if(id===2){
      const step=Math.abs(sin(a*2));
      m.position.y+=step*14;m.rotation.z=.23*sin(a*2);m.rotation.x=.22*amp;
      m.scale.y=1+.09*step;
    }else{
      sway(18*wave);m.rotation.z=-.4*wave;
      m.position.y+=amp*(18+8*cos(a*2));
    }
    for(let j=0;j<22;j++){
      const k=j/22,r=(k+f*2)%1,angle=j*2.4+a*2;
      const u=clamp(p-r*.33),x=from.x+dx*u,z=from.z+dz*u;
      const size=amp*(1-r)*5;
      if(id===0)trail.piece(j%2?0xff4921:0xffcd50,m.position.x+sin(angle)*32,6+65*r,m.position.z+cos(angle)*32,size*2,size*.52,size,angle);
      if(id===1)trail.piece(j%2?0x65ebff:0xceffff,x+sin(j)*23,4+r*45,z+cos(j)*23,size,size*1.2,size);
      if(id===2)trail.piece(j%2?0x88dc32:0xffd252,x+sin(j)*27,4+sin(r*PI)*21,z+cos(j)*27,size*1.6,size*.55,size,angle);
      if(id===3)trail.piece(j%2?0xff5821:0xffe548,x+sin(j)*16,6+r*62,z+cos(j)*15,size,size*2.6,size,.3*sin(j));
    }
  }
  return {wildlife,animate,finish:trail.flush};
}


// Encostas e nascentes em clareiras, fora das trilhas.
function landscape(scene,ground,lake){
  let seed=743;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const stone=[],box=[],mist=[],moss=[],p=new T.Object3D();
  function put(group,c,x,y,z,w,h,d,a=0,b=0){
    p.position.set(x,y,z);p.scale.set(w,h,d);p.rotation.set(b,a,0,'YXZ');p.updateMatrix();
    group.push([p.matrix.clone(),new T.Color(c)]);
  }
  const falls=lake?[[81,103,.86],[1177,704,.87],[1135,93,.7]]:[[1075,379,1],[412,600,.74],[1260,194,.71]];
  for(const [x,z,s] of falls){
    const piece=(g,c,u,v,q,w,h,d,a,b)=>put(g,c,x+s*u,s*v,z+s*q,s*w,s*h,s*d,a,b);
    for(let j=0;j<36;j++){
      const a=j*2.4,r=33+rnd()*19,u=cos(a)*r,q=sin(a)*r*.65;
      const h=q<0?42+rnd()*30:2+rnd()*4;
      piece(stone,[0x404548,0x6c6960,0x485653,0x384547][j%4],u,h*.46,q,11+rnd()*11,h*.68,16,a);
      if(q<0||Math.abs(u)>28)piece(moss,j%2?0x51842f:0x387338,u,h*1.07,q,13,5,13,a);
    }
    for(let i=0;i<4;i++)piece(stone,[0x14464b,0x096567,0x0a9491,0x39b6ac][i],0,7+i*.7,17,49-i*7,3,27-i*4);
    for(let j=-6;j<=6;j++){
      const h=68-6*Math.abs(j)*.3+3*cos(j*4);
      piece(stone,0x34423e,j*3,30,-5,10,h*.63,10);
      piece(box,[0x9cf9ee,0x55d5e2,0x219eb9,0x8fedff][(j+6)%4],j*3,h/2+4,6+2*cos(j),4.3,h,6.3,0,-.23);
      piece(mist,0xeaffff,j*3,8,15+sin(j)*4,7,3,6);
      piece(mist,0xbfffff,j*3,h+3,-2,4,2,5);
    }
  }
  // Semente própria para manter a distribuição da vegetação.
  seed=4058964927;
  for(let i=0;i<8800;i++){
    const x=rnd()*1320-30,z=rnd()*900-25,{distance,height:y}=ground(x,z);
    if(lake&&(i%5!==0||Math.hypot((x-630)/362,(z-425)/200)<1))continue;
    if(Math.hypot(x-193,z-222)<15||distance<26||bank(x,z)<16||falls.some(([u,v,s])=>Math.hypot(u-x,v-z)<s*51))continue;
    const r=Math.min(distance-16,4+rnd()*10);
    if(ground(x,z-(y+r)*.79).distance<r+22)continue;
    const dark=lake||x>830&&z>180&&z<600;
    put(stone,0x14392a,x,y-4,z,r,r*.75,r);
    for(let j=0;j<5;j++){
      const a=j*2.4+x;
      put(moss,(dark?[0x234754,0x27736a,0x437576,0x485974,0x62a07b]:[0x0b4e34,0x22622e,0x428233,0x74a837,0x397839])[j],x+sin(a)*r*.46,y+r*.42,z+cos(a)*r*.46,r*.32,r*.19,r*.7,a,-.58);
    }
    if(rnd()<.11)put(mist,dark?0xbca0ff:0xffb632,x,y+r,z,2,2,2);
  }
  for(const [list,geo,mat] of [[stone,new T.IcosahedronGeometry(1),new T.MeshLambertMaterial()],[box,new T.BoxGeometry(),new T.MeshLambertMaterial()],[mist,new T.IcosahedronGeometry(1),new T.MeshBasicMaterial()],[moss,new T.OctahedronGeometry(),new T.MeshLambertMaterial()]]){
    const m=new T.InstancedMesh(geo,mat,list.length);
    list.forEach(([pose,c],i)=>{m.setMatrixAt(i,pose);m.setColorAt(i,c)});scene.add(m);
  }
  const drops=batch(scene,370,false);
  return t=>{
    for(const [x,z,s] of falls){
      drops.origin(x,0,z,0,s);
      for(let i=0;i<77;i++){
        const u=(i*.618+t*(.94+.11*sin(i)))%1;
        if(i<45)drops.piece(i%2?0xe2fffc:0x57d9ff,17*sin(i*34),64-55*u*u,4+14*u,.8,2+4*u,1.35);
        else drops.piece(0xcfffff,sin(i*14)*(15+11*u),8+10*sin(u*PI),13+16*u,1.6-u);
      }
    }
    // Boitatá, a serpente de olhos luminosos.
    drops.origin(748,ground(748,348).height+8,348);
    for(let i=0;i<38;i++){
      const u=i/37,x=-31+60*u,z=16*sin(u*8+t*1.4),y=6+23*u**5+3*cos(t+u*7);
      drops.piece(0xd3310c,x,y,z,2+5*u);
      drops.piece(i%3?0xff9b15:0xffe167,x,y+3+4*u,z,1+3*u,4+3*sin(i+t*5),2);
      if(i===37){
        drops.piece(0xe75017,x+3,y,z,11,7,8);
        for(const q of [-1,1])drops.piece(0xfff9ae,x+6,y+4,z+q*6,2.4);
      }
    }
    // Curupira behind a thicket, red hair and backward feet.
    drops.origin(193,ground(193,222).height,222,-.4);
    for(const q of [-1,1]){
      drops.piece(0xad5021,q*4,7,0,3,8,3);
      drops.piece(0xbe6829,q*4,2,-3,3,2,6);
      drops.piece(0xd97935,q*8,20,0,3,8,3,q*.3);
    }
    drops.piece(0xc77436,0,20,0,8,9,6);drops.piece(0x51a02e,0,14,0,10,5,8);
    drops.piece(0xe88940,0,31,0,10,10,9);
    for(const q of [-1,1])drops.piece(0x211410,q*4,32,8,1.8,2.5,1.8);
    for(let j=-3;j<=3;j++)drops.piece(j%2?0xff5a08:0xd92409,j*3,41,0,4,11-Math.abs(j)+sin(t*3+j),6,-j*.17);
    drops.flush();
  };
}
