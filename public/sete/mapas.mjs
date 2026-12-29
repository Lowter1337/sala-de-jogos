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
export const maps=[
  {id:'mata',name:'Mata dos Encantos',homes:['Sudeste','Noroeste'],houses:seteData.houses,links:seteData.links},
  lake()
];
export const mapFor=id=>maps.find(m=>m.id===id)??maps[0];

export const docks={66:73,73:66,68:75,75:68};
export const portNames={66:'Junco',73:'Garça',68:'Vitória-régia',75:'Boto'};
export const lowWater=(turn,count)=>Math.floor((turn-1)/count)%2===1;
