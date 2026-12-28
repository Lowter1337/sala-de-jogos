// All times are relative to the animation cue, in seconds.
import {output} from './musica.js';
const buffers=new WeakMap();
function noise(ctx){
  if(!buffers.has(ctx)){
    const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    buffers.set(ctx,buffer);
  }
  return buffers.get(ctx);
}

export function soundBank(ctx){
  const bus=ctx.createGain();
  bus.gain.value=.58;
  bus.connect(output(ctx));
  function play(kind,{element,sides,count=1,duration=.45,side=0,adv=false}={}){
    const now=ctx.currentTime;
    function layer(type,start,length,from,to,level,attack=.004,pan=side,q=1){
      const at=now+start,end=at+length,env=ctx.createGain();
      let source,pitch;
      if(type==='noise'){
        source=ctx.createBufferSource();source.buffer=noise(ctx);
        const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=q;
        pitch=filter.frequency;source.connect(filter);filter.connect(env);
      }else{
        source=ctx.createOscillator();source.type=type;
        pitch=source.frequency;source.connect(env);
      }
      pitch.setValueAtTime(from,at);pitch.exponentialRampToValueAtTime(to,end);
      env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(level,at+attack);
      env.gain.exponentialRampToValueAtTime(.0001,end);
      if(ctx.createStereoPanner){
        const stereo=ctx.createStereoPanner();stereo.pan.value=pan;
        env.connect(stereo);stereo.connect(bus);
      }else env.connect(bus);
      if(type==='noise')source.start(at,Math.random()*.25);else source.start(at);
      source.stop(end+.002);
    }
    const air=(...args)=>layer('noise',...args);
    const tone=(...args)=>layer('sine',...args);
    if(kind==='roll'){
      const pitch=sides===20?470:sides===12?670:910;
      for(let i=0;i<count;i++){
        const pan=count===1?0:(i/(count-1)-.5)*.85;
        for(const t of [0,.31,.56,.74,.87,.97]){
          const delay=(t+i*.035)*duration,hz=pitch*(.87+Math.random()*.31);
          const vol=(1-t*.49)/Math.sqrt(count);
          air(delay,.048,4600,1550,.37*vol,.001,pan);
          tone(delay,.063,hz,hz*.69,.17*vol,.001,pan);
          tone(delay,.078,226,112,.11*vol,.002,pan);
        }
      }
    }else if(kind==='attack'){
      air(0,.26,340,2650,.54,.084);
      tone(.025,.19,215,69,.18);
    }else if(kind==='dodge'){
      air(0,.25,1600,6100,.34,.055);
      air(.085,.23,4500,800,.28,.042,-side);
      tone(.035,.21,770,1760,.067,.042);
    }else if(kind==='impact'){
      air(0,.16,3100,210,.61);
      tone(0,.27,195,46,.48);
      tone(.014,.21,342,93,.19);
      if(adv)air(.07,.24,4600,750,.37);
    }else if(kind==='spell'){
      if(element==='Fogo'){
        air(0,.59,175,1020,.74,.12);
        for(let i=0;i<11;i++)air(.04+i*.038,.064,2400+Math.random()*3300,590,.21,.002);
      }else if(element==='Água'){
        air(0,.54,900,3600,.32,.09);
        for(let i=0;i<8;i++){
          const f=290+(i*163)%510;
          tone(i*.049,.125,f,f*2.5,.125,.012);
        }
      }else if(element==='Planta'){
        for(let i=0;i<6;i++){
          air(i*.064,.135,5600,1100,.29,.021,i%2?.32:-.32);
          layer('triangle',i*.064,.084,270+i*37,128,.145);
        }
      }else{
        if(element.includes('Vento')){
          air(0,.62,330,2600,.43,.16,-side,2.2);
          air(.12,.48,2100,320,.48,.14,side,2.5);
          tone(.05,.47,540,980,.056,.17);
        }
        if(element.includes('Elétrico')){
          for(let i=0;i<7;i++){
            air(i*.048,.083,6900,1600,.28,.001);
            layer('sawtooth',i*.048,.066,1250-i*105,88,.081,.002);
          }
        }
      }
    }
  }
  return {play,stop(){
    const t=ctx.currentTime;
    bus.gain.setTargetAtTime(0,t,.004);
    setTimeout(()=>bus.disconnect(),42);
  }};
}
