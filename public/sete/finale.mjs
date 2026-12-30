// Use the server's winners even when the final delivery outweighs a higher score.
export function ending(s){
  const players=new Map(s.players.map(p=>[p.id,p]))
 const people=s.seats.map(q=>({...q,name:q.name??players.get(q.id).name,player:players.get(q.id),
    ...(s.finale?.feats?.find(t=>t.id===q.id)||{}),winner:s.winners.includes(q.id)}))
  const goal=!s.prestige&&people.some(p=>p.winner&&p.delivered.length>=s.rules.goal)
  const rank=p=>goal?p.delivered.length:p.player.score
  people.sort((a,b)=>Number(b.winner)-Number(a.winner)||rank(b)-rank(a))
  const winners=people.filter(p=>p.winner)
  const deliveries=s.finale?.deliveries||[]
  const last=deliveries.at(-1)
  const moments=[]
  const h=s.finale?.highlight
  if(h&&people.some(p=>p.id===h.id))moments.push({...h,type:'feat'})
  if(deliveries.length>1&&deliveries.length===people.reduce((n,p)=>n+p.delivered.length,0))
    moments.push({...deliveries[0],type:'first'})
  moments.sort((a,b)=>a.turn-b.turn)
  if(last)moments.push({...last,type:'last'})
  moments.push({type:'winner',turn:s.turn},{type:'score'})
  return {people,winners,goal,moments,deliveries}
}

export function playFinal(s,{image,esc,items,C,pawnArt,map,fx,earnedXP,cue,music}){
 const {people,winners,goal,moments,deliveries}=ending(s)
 const title=winners.map(q=>esc(q.name)).join(' e ')
 const tie=winners.length>1
 const reason=s.rules.roundLimit?s.rules.roundLimit+' rodadas completas · '+(tie?'Vitória compartilhada com ':'Maior Prestígio com ')+winners[0].player.score+' PP.':s.prestige?'Ritual de Ascensão realizado com '+winners[0].player.score+' PP.':goal?'Meta de '+s.rules.goal+(s.rules.goal===1?' Encanto':' Encantos')+' alcançada.':
   'Os sete Encantos chegaram aos santuários. '+(tie?'Empate com ':'Maior pontuação da mesa, ')+winners[0].player.score+' pontos.'
 const [art,verse]=({
   mata:['missao-01','A mata guarda cada passo'],
   lua:['missao-19','O lago devolve o luar'],
   sertao:['missao-21','O vento leva a notícia']
 })[s.mapId]||['missao-01','A jornada chegou ao fim']
 const name=id=>esc(people.find(q=>q.id===id)?.name||'Viajante')
 const round=t=>Math.ceil(t/people.length)
 const root=document.createElement('dialog')
 root.className='seteEnd '+s.mapId
 root.setAttribute('aria-label','Final da jornada em '+map)
 root.innerHTML=image(art,'endScenery')+'<div class="endDust" aria-hidden="true">'+Array.from({length:32},(_,i)=>'<i style="left:'+((i*31)%100)+'%;animation-delay:-'+i*.71+'s;animation-duration:'+(5+i%7)+'s"></i>').join('')+
 '</div><div class="endTop"><b>✦ &nbsp; Sete Encantos</b><span>'+esc(map)+'</span><button data-jump>Ir ao placar</button></div>'+
 '<div class="endStage" aria-live="polite"></div><div class="endNav"><button data-past aria-label="Cena anterior">‹</button><button data-hold>Pausar</button><button data-ahead aria-label="Próxima cena">›</button></div>'
 document.body.append(root)
 const get=k=>root.querySelector(k),stage=get('.endStage'),jump=get('[data-jump]'),nav=get('.endNav'),hold=get('[data-hold]')
 const end=moments.length-1
 let index=fx?0:end,paused=!fx,timer,started,remaining,closed=false
 function score(){
  return '<div class="endResult"><small>'+esc(map)+' &nbsp; ◆ &nbsp; Rodada '+round(s.turn)+'</small><h2>'+(tie?'Empate entre ':'Vitória de ')+title+'</h2><p>'+reason+'</p><div class="endRows">'+people.map(p=>
    '<article class="'+(p.winner?'laurel':'')+'">'+image(pawnArt(p.player))+'<div><strong>'+(p.winner?'✦ ':'')+esc(p.name)+(p.player.bot?' · Bot':'')+'</strong>'+
    (p.captures!=null?'<div class="endStats">Capturas '+p.captures+' · Evoluções '+p.evolutions+' · Vitórias selvagens '+p.wins+' · Nocautes em duelo '+p.duels+' · Missões '+p.missions+'</div>':'')+
    earnedXP(p.journeyXP,p.storyCoins)+'</div><div class="endCount"><b>'+(goal?p.delivered.length+'/'+s.rules.goal+' ◆':p.player.score+(s.prestige?' PP':' pts'))+'</b><span>'+(goal?p.player.score+' pts':p.delivered.length+' ◆')+'</span></div></article>').join('')+'</div>'+
    (deliveries.length?'<details class="endTrail"><summary>Ordem das entregas</summary>'+deliveries.map(d=>'<p>Turno '+d.turn+' · '+name(d.id)+' · '+esc(items[d.item][0])+' (+'+items[d.item][1]+')</p>').join('')+'</details>':'')+
    '<div class="endActions"><button data-rewatch>↻ Rever final</button><button data-exit>Voltar à mesa</button></div></div>'
 }
 function render(m){
  const winner=m.type==='winner',feat=m.type==='feat'
  const art=winner?winners.map(q=>image(pawnArt(q.player))).join(''):image(feat?'c'+m.form:'item'+m.item)
  const heading=winner?title:esc(feat?C[m.form].name:items[m.item][0])
  const label=winner&&s.prestige?'Mestre das Histórias':winner?(tie?'Vitória compartilhada':'Vitória'):feat?(m.boss?'Guardião derrotado':m.foe?'Duelo na trilha':'Novo vínculo'):m.type==='first'?'Primeira entrega':s.prestige?'Última entrega':'Entrega decisiva'
  const line=winner?reason:feat?name(m.id)+(m.boss?' venceu o guardião.':m.foe?' derrubou a criatura de '+name(m.foe)+'.':' conquistou uma nova companhia.'):
    name(m.id)+' levou o Encanto ao santuário e somou '+items[m.item][1]+' pontos.'
  return '<div class="endScene '+(winner?'crowning':'')+'"><div class="endMedal">'+art+'</div><div class="endVerse">'+(winner?verse:'Rodada '+round(m.turn)+' &nbsp; / &nbsp; Turno '+m.turn)+'</div><small>✦ &nbsp; '+label+' &nbsp; ✦</small><h2>'+heading+'</h2><p>'+line+'</p></div>'
 }
 function run(){
  clearTimeout(timer)
  root.classList.toggle('frozen',paused||document.hidden||index===end)
  hold.textContent=paused?'Continuar':'Pausar'
  if(!paused&&!document.hidden&&index<end){
   started=performance.now()
   timer=setTimeout(()=>scene(index+1),remaining)
  }else started=null
 }
 function stop(){
  if(started!=null)remaining=Math.max(0,remaining-performance.now()+started)
  started=null;clearTimeout(timer)
 }
 function scene(i){
  if(closed||i<0||i>end)return
  index=i
  const final=i===end
  const m=moments[i]
  remaining=m.type==='winner'?4800:3800
  root.classList.toggle('endScore',final)
  nav.hidden=final
  jump.textContent=final?'Fechar':'Ir ao placar'
  get('[data-past]').disabled=i===0
  stage.innerHTML=final?score():render(m)
  stage.scrollTop=0
  if(final){
   music('')
   get('[data-rewatch]').onclick=()=>{paused=false;scene(0);hold.focus()}
   get('[data-exit]').onclick=close
   if(root.open)jump.focus()
  }else{
   music('mata')
   if(fx)cue(m.type==='winner'?660:392)
  }
  run()
 }
 function visibility(){stop();run()}
 function close(){
  if(closed)return
  closed=true;stop();document.removeEventListener('visibilitychange',visibility)
  music('');root.close();root.remove()
 }
 root.oncancel=e=>{e.preventDefault();jump.click()}
 jump.onclick=()=>index===end?close():scene(end)
 get('[data-past]').onclick=()=>scene(index-1)
 get('[data-ahead]').onclick=()=>scene(index+1)
 hold.onclick=()=>{stop();paused=!paused;run()}
 root.onkeydown=e=>{
  if(index===end)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();scene(index+(e.key==='ArrowRight'?1:-1))}
 }
 document.addEventListener('visibilitychange',visibility)
 scene(index);root.showModal()
 return close
}
