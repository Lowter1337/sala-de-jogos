import test from 'node:test'
import assert from 'node:assert/strict'
import {ending} from './public/sete/finale.mjs'
import {createTable,playLocal,tableView} from './public/sete/local.mjs'

test('Encerramento registra a entrega final e não entrega os diários pessoais',()=>{
 let t=createTable(['Sol','Lu'])
 for(const d of [{action:'setting',key:'goal',value:1},{action:'pick',pawn:0,home:1,starter:7},{action:'seat',target:'local-1'},{action:'pick',pawn:1,home:2,starter:4},{action:'start'}])t=playLocal(t,d)
 const g=t.room.seven,p=g.seats[g.index]
 p.item=2;p.pc=1;p.journal[15]={captured:2,met:4,won:3}
 assert.equal(tableView(t).finale,undefined)
 t=playLocal(t,{action:'deliver',turn:g.turn,serial:g.serial})
 const v=tableView(t)
 assert.equal(v.phase,'finished')
 assert.deepEqual(v.finale.deliveries,[{turn:g.turn,id:p.id,item:2}])
 assert.equal(ending(v).winners[0].captures,2)
 assert.deepEqual(ending(v).moments.map(m=>m.type),['last','winner','score'])
 assert.equal(ending(v).goal,true)
 assert.deepEqual(ending(v),ending(tableView(JSON.parse(JSON.stringify(t)))))
 assert.equal(playLocal(t,{action:'reset'}).room.seven,undefined)
})
test('Meta de entregas prevalece mesmo com pontuação menor',()=>{
 const v={turn:7,rules:{goal:2},seats:[{id:'l',delivered:[2]},{id:'r',delivered:[0,3]}],players:[{id:'r',score:17},{id:'l',score:20}],winners:['r']}
 assert.equal(ending(v).people[0].id,'r')
 assert.deepEqual(ending(v).moments.map(m=>m.type),['winner','score'])
})
test('Empate por pontos preserva os dois vencedores e ordena os acontecimentos',()=>{
 const s={rules:{goal:4},turn:25,players:[{id:1,score:34},{id:2,score:34},{id:3,score:25}],winners:[1,2],seats:[[0,4,1],[2,6],[5,3]].map((delivered,i)=>({id:i+1,delivered}))}
 s.finale={feats:[],highlight:{turn:5,id:2,form:7},deliveries:[1,2,3,4,5,6,7].map(turn=>({turn}))}
 const result=ending(s)
 assert.equal(result.goal,false)
 assert.equal(result.winners.length,2)
 assert.deepEqual(result.moments.map(m=>m.type),['first','feat','last','winner','score'])
})
