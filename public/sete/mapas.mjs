import {seteData} from './dados.mjs';

// Each row describes half a circuit. Opposite banks have matching approaches.
function lake(){
  const houses=[],links=[],rings=[];
  const icons={S:'santuario',N:'casa-neutra',C:'acampamento-abandonado',B:'batalha-obrigatoria',
    R:'descanso',M:'comerciante',J:'altar-garrafa-do-saci',A:'agua',F:'mata-fechada',D:'sombra'};
  const types={n:'rota-normal',a:'rota-agua',f:'rota-mata-fechada',d:'rota-escuridao'};
  const terrain={n:'sem-ambiente',a:'agua',f:'mata-fechada',d:'sombra'};
  let returnSite=0,next=3;
  function connect(a,b,type,gate){
    links.push({a:a.id,b:b.id,type:types[type],gate:gate?'bloqueio-'+gate:'sem-bloqueio'});
  }
  function circuit(rx,ry,cells,biomes,roads){
    const ring=[],count=cells.length*2;
    // Uniform arc length keeps the short ends of the lake readable.
    const curve=[{x:rx,y:0,d:0}];
    for(let j=1;j<=1440;j++){
      const t=j*Math.PI/720,x=rx*Math.cos(t),y=ry*Math.sin(t),last=curve.at(-1);
      curve.push({x,y,d:last.d+Math.hypot(x-last.x,y-last.y)});
    }
    for(let j=0;j<count;j++){
      const k=j%cells.length;
      const point=curve.find(p=>p.d>=curve.at(-1).d*j/count);
      let tile=cells[k];
      if(rings.length===3&&j===3)tile='J';
      if(!rings.length&&j===27)tile='D';
      const id=tile==='S'?(j?2:1):next++;
      const icon=tile==='O'?'retorno-item-'+String(++returnSite).padStart(2,'0'):icons[tile];
      const h={id,x:630+Math.round(point.x),y:425+Math.round(point.y),icon,
        terrain:({A:'agua',D:'sombra',F:'mata-fechada'})[tile]||terrain[biomes[k]]};
      houses.push(h);ring.push(h);
    }
    ring.forEach((node,i)=>connect(node,ring[(i+1)%count],roads[i%cells.length]));
    rings.push(ring);
  }
  circuit(592,381,'SNCBRMNBJACNRMBCNA','nnffnnfddaanfnffaa','nnffnnfdnaanfndfan');
  circuit(456,277,'OBJCFRBMOCJBA','fdnaffdnaaaad','fdnffndnaaaad');
  circuit(285,165,'OBJRONO','adffaad','adffaad');
  circuit(121,77,'OB','aa','aa');
  // Gates are shortcuts, never the sole way to reach an objective.
  function spokes(level,paths){
    const a=rings[level],b=rings[level+1];
    for(const [i,j,type,gate] of paths){
      for(const half of [0,1])connect(a[i+half*a.length/2],b[j+half*b.length/2],type,gate);
    }
  }
  spokes(0,[[1,1,'f'],[3,2,'n'],[5,4,'a','agua'],[6,5,'n'],[8,6,'d'],[10,7,'a'],
    [12,9,'f'],[14,10,'d','fogo'],[16,11,'n'],[17,12,'a']]);
  spokes(1,[[0,0,'f','planta'],[2,1,'d'],[4,2,'f'],[5,3,'n'],[7,4,'a','vento'],[9,5,'n'],[11,6,'a']]);
  spokes(2,[[0,0,'a','eletrico'],[1,0,'a'],[3,1,'d'],[5,1,'a']]);
  const crossings=[[66,77],[73,79],[68,79],[75,77]].map(([a,b])=>({a,b,type:'rota-normal',gate:'sem-bloqueio',ford:true}));
  return {crossings,id:'lua',name:'Lago da Lua',homes:['Leste','Oeste'],houses:houses.sort((a,b)=>a.id-b.id),links};
}
// Trilhas de tropeiros. A numeração dos santuários é fixa nos três cenários.
// Each pair has a shallow pass and a deep pass. Closed roads remain in
// the graph for a Wind leader, and are drawn as windblown sand.
export const duneNames={4:'Poente',12:'Poente',25:'Esquecidos',35:'Esquecidos',72:'Sol Morto',80:'Sol Morto'};
export function duneRoads(board,phase){
  const stage=Math.floor(phase/2),night=phase%2;
  const shifted=[[4,5,4,12],[25,26,25,35],[79,80,72,80],
    [12,21,4,13],[35,43,25,16],[63,72,80,70]].slice(0,stage*3);
  const roads=board.links.map(l=>shifted.some(([a,b])=>l.a===a&&l.b===b)?{...l,buried:true}:l);
  for(const [,,a,b] of shifted)roads.push({a,b,type:'rota-normal',gate:'sem-bloqueio',drift:true});
  if(night)roads.push(...board.crossings);
  return phase===5?roads.map(l=>l.buried?{...l,buried:false,ghost:true}:l):roads;
}
function sertao(){
  const houses=[],links=[],crossings=[],wells={};
  const kinds={S:'santuario',W:'agua',N:'casa-neutra',R:'descanso',C:'acampamento-abandonado',
    M:'comerciante',B:'batalha-obrigatoria',J:'altar-garrafa-do-saci'};
  const half='ONBCJMNBO'+'NCWRBOCRN'+'JBOMNCBWR'+'RBCJONJOB'+'SMWB';
  const layout=half+'J'+[...half].reverse().join('');
  const springs=['Olho do Umbu','Cacimba do Sol','Poço de Pedra','Poço da Lua','Cacimba do Vento','Olho do Juá'];
  let seq=3,site=0,well=0;
  for(let n=0;n<81;n++){
    const row=Math.floor(n/9),col=n%9,k=layout[n];
    const id=k==='S'?(col===0?1:2):seq++;
    const x=64+col*141+Math.round(24*Math.sin(row*2.1+col*.65));
    const y=59+row*91+Math.round(19*Math.sin(col*1.3+row*.85));
    if(k==='W'){wells[id]={name:springs[well],permanent:well!==1&&well!==4};well++}
    const terrain=k==='W'?'agua':k==='S'?'sem-ambiente':(row+col)%5===0?'sombra':(3*row+col)%4===1?'mata-fechada':'sem-ambiente';
    houses.push({id,x,y,terrain,icon:k==='O'?'retorno-item-'+String(++site).padStart(2,'0'):kinds[k]});
  }
  const gates=['planta','vento','fogo','eletrico','agua'];
  function edge(i,j,gate,ghost=false){
    const a=houses[i],b=houses[j];
    const type=ghost?'rota-normal':a.icon==='agua'||b.icon==='agua'?'rota-agua':
      (i+j)%7===0?'rota-escuridao':(i+j)%5===0?'rota-mata-fechada':'rota-normal';
    (ghost?crossings:links).push({a:a.id,b:b.id,type,gate:gate?'bloqueio-'+gate:'sem-bloqueio',ghost});
  }
  for(let i=0;i<81;i++){
    const r=Math.floor(i/9),c=i%9;
    if(c<8)edge(i,i+1);
    if(r<8&&(c===0||c===8||(r+c)%2===0))edge(i,i+9);
  }
  for(const [n,i] of [3,21,31,47,59].entries())edge(i,i+9,gates[n]);
  for(const i of [10,15,30,40,54,61])edge(i,i+10,null,true);
  return {id:'sertao',dunes:duneNames,name:'Sertão das Almas',homes:['Poente','Nascente'],wells,links,crossings,houses:houses.sort((a,b)=>a.id-b.id)};
}
export function sertaoClock(round){
  const day=(round-1)%6,night=day%2===1;
  const stage=Math.floor(day/2);
  return {round,phase:day,night,stage,season:['Terra molhada','Estiagem','Seca severa'][stage],
    loss:night||stage===0?0:stage,rain:round>1&&day===0};
}

export const maps=[
  {id:'mata',name:'Mata dos Encantos',homes:['Sudeste','Noroeste'],houses:seteData.houses,links:seteData.links},
  lake(),sertao()
];
export const mapFor=id=>maps.find(m=>m.id===id)??maps[0];

export const docks={66:73,73:66,68:75,75:68};
export const portNames={66:'Junco',73:'Garça',68:'Vitória-régia',75:'Boto'};
export const lowWater=(turn,count)=>Math.floor((turn-1)/count)%2===1;

export const matchOptions={
  mode:['rescue','stories'],pp:[100,150,250,400],roundLimit:[0,25,40,50,65],
  goal:[1,2,3,4,5,6,7],hearts:[1,2,3,4,5],steps:['map',0,1,2,3],
  interval:['map',0,1,2,3,4,5],myths:['deck',0,5,15,30,50,100]
};
export const matchDefaults={goal:3,hearts:3,steps:'map',interval:'map',myths:'deck'};
export function matchRules(mapId,options={}){
  const r={...matchDefaults,...options};
  if(r.mode==='stories'){
    if(r.roundLimit)delete r.pp;
    else r.pp??=150;
  }else{delete r.mode;delete r.pp;delete r.roundLimit}
  if(r.steps==='map')r.steps=Number(mapId==='mata');
  if(r.interval==='map')r.interval=mapId==='sertao'?1:3;
  return r;
}
export const upcomingEvent=(round,interval)=>interval?round+interval-round%interval:null;
