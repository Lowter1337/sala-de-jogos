import {seteData} from './dados.mjs';

// A separate encounter, outside the creature decks and their discard piles.
export const NAIA=96;
export const approaches=[77,78,79,80];
export const fighters=[...seteData.creatures];
export const OX=97;
fighters[OX]={key:'boi-do-areal',name:'Boi do Areal',el:'Vento',stats:[6,11,2],
  p:'Sentinela da Cidade Soterrada · não pode ser capturado.',
  a:'Vitória · receba o Sino do Areal. Sua primeira escavação de cada turno é gratuita.'};
fighters[NAIA]={
  key:'naia',name:'Naiá',el:'Água',stats:[7,24,3],
  p:'Espelho Lunar · ao esquivar, recupera 1 de vida e devolve 1 de dano. Filha da Lua · +2 Poder na cheia ou +3 Esquiva na vazante.',
  a:'Florescer das Águas · a cada 3 trocas, cura 3 e remove efeitos negativos. Eclipse · ao chegar a 8 de vida ou menos, +1 dano e −2 Esquiva até adormecer.'
};
export const guardianStats=g=>[7+(g.low?0:2),24,3+(g.low?3:0)-(g.eclipse?2:0)];
export const roundOf=g=>Math.ceil(g.turn/g.seats.length);
export function awaken(g){
  const round=roundOf(g);
  if(round<5||g.naia?.winner)return;
  const cycle=5+7*Math.floor((round-5)/7);
  if(g.naia?.cycle!==cycle)g.naia={cycle,hp:24,damage:{},eclipse:false,exchanges:0};
}
export const awake=g=>!!g.naia&&!g.naia.winner&&roundOf(g)<g.naia.cycle+3;
