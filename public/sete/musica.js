// Shared audio context, independent music and effects buses.
let ctx,score,foley,wanted='',current,loading='',failed='';
const tracks=new Map(),offsets={};
const panel=document.querySelector('#mix');
const status=panel.querySelector('small');
const levels={music:35,fx:85};
function volume(){
  if(!ctx)return;
  score.gain.setTargetAtTime(levels.music/100,ctx.currentTime,.018);
  foley.gain.setTargetAtTime(levels.fx/100,ctx.currentTime,.012);
}
export function output(audio){return audio===ctx?foley:audio.destination}
export function unlockSound(){
  if(!window.AudioContext)return;
  try{
    if(!ctx){
      ctx=new AudioContext();
      score=ctx.createGain();foley=ctx.createGain();
      score.gain.value=levels.music/100;foley.gain.value=levels.fx/100;
      score.connect(ctx.destination);foley.connect(ctx.destination);
      ctx.onstatechange=sync;
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
    if(failed){failed='';sync()}
    else if(!current)sync();
    return ctx;
  }catch{return ctx}
}
function fadeOut(){
  if(!current)return;
  const {source,gain,name,started}=current,t=ctx.currentTime;
  offsets[name]=(t-started)%source.buffer.duration;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setTargetAtTime(0,t,.21);
  source.stop(t+1.2);current=null;
}
function sync(){
  const name=document.hidden||!levels.music?'':wanted;
  status.textContent=!levels.music?'Música silenciada':!wanted?'A música começa na partida':
    !ctx||ctx.state!=='running'?'Toque para ouvir':failed===name?'Toque para tentar de novo':
    name==='duelo'?'Batalha · Pulso da mata':'Exploração · Trilha das águas';
  if(!ctx)return;
  if(!name){fadeOut();return}
  if(ctx.state!=='running'||current?.name===name||failed===name)return;
  if(!tracks.has(name)){
    if(loading)return;
    loading=name;
    fetch('/sete/'+name+'.mp3').then(res=>{
      if(!res.ok)throw Error(res.status);
      return res.arrayBuffer();
    }).then(data=>ctx.decodeAudioData(data)).then(buffer=>tracks.set(name,buffer))
      .catch(()=>{failed=name;if(name===wanted)fadeOut()})
      .finally(()=>{loading='';sync()});
    return;
  }
  fadeOut();
  const source=ctx.createBufferSource(),gain=ctx.createGain(),t=ctx.currentTime;
  source.buffer=tracks.get(name);source.loop=true;
  source.connect(gain);gain.connect(score);
  gain.gain.value=0;gain.gain.setTargetAtTime(name==='duelo'?.74:1,t,.28);
  const offset=offsets[name]||0;
  source.start(t,offset);
  current={name,source,gain,started:t-offset};
}
export function music(name){
  if(wanted!==name){wanted=name;sync()}
}
for(const input of panel.querySelectorAll('input')){
  const key=input.name,store='sete-volume-'+key;
  const value=Number(localStorage.getItem(store)??levels[key]);
  input.value=Number.isFinite(value)?value:levels[key];
  const update=()=>{
    levels[key]=Number(input.value);
    input.parentElement.querySelector('output').textContent=input.value+'%';
    volume();sync();
  };
  update();
  input.oninput=()=>{unlockSound();update();localStorage.setItem(store,input.value)};
}
document.addEventListener('visibilitychange',sync);
document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target))panel.open=false});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && panel.open){
   panel.open=false;
   panel.querySelector('summary').focus({preventScroll:true});
 }
});
document.addEventListener('keydown',unlockSound,true);
