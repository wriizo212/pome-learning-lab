import assert from 'node:assert/strict';
import {KEY,fresh,read,write,reach,starts,finished,ids} from './first-path-state.mjs';
const mem=(o={})=>({getItem:k=>k in o?o[k]:null,setItem:(k,v)=>{o[k]=v},o}),own=['pome-poster','pome.evidence.v1',KEY];
assert(starts({store:mem(),own}),'a new learner starts here');
assert(starts({store:mem({'pome-think':'{}'}),own:[...own,'pome-think']}),'the six tasks before the site do not skip it');
assert(!starts({store:mem({'pome-poster':'{}'}),own}),'saved progress goes to the full site');
assert(!starts({store:mem(),own,hash:'#uasb'})&&!starts({store:mem(),own,demo:5})&&!starts({store:mem(),own,search:'?debug=1'})&&!starts({store:mem(),own,search:'?go=clues'}));
assert(starts({store:mem({'pome-poster':'{}'}),own,search:'?easy=1&debug=1'}),'can be opened again by link');
{const s=mem();write(s,{...fresh(),step:1,guess:'B'});assert(starts({store:s,own}),'an unfinished path is resumed');write(s,{...fresh(),done:true});assert(!starts({store:s,own}))}
{const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('full')}};assert(!starts({store:blocked,own}));assert(!write(blocked,fresh()));assert.deepEqual(read(blocked),fresh())}
// Nobody lands on a step they have not reached, whatever was saved.
for(const [v,step] of [['{"step":3}',1],['{"step":3,"guess":"A"}',2],['{"step":3,"guess":"A","pair":"PR-1"}',3],['{"step":-4}',0],['nonsense',0],['{"step":1,"guess":"Z"}',1],['null',0]])assert.equal(read(mem({[KEY]:v})).step,step,v);
assert.equal(reach({guess:null,pair:null}),1);
const book=(...p)=>JSON.stringify({pairs:p.map(([id,names,done])=>({id,names,items:{cod:{done}}}))});
assert.equal(finished(book(['PR-1',['A','B'],true]),['A','B'],['PR-1']),null,'an old test does not count');
assert.equal(finished(book(['PR-1',['A','B'],true],['PR-2',['B','A'],true]),['A','B'],['PR-1']),'PR-2');
assert.equal(finished(book(['PR-3',['C','D'],true]),['A','B'],[]),null);assert.equal(finished(book(['PR-3',['A','B'],false]),['A','B'],[]),null);
assert.equal(finished('x',['A','B'],[]),null);assert.deepEqual(ids('x'),[]);assert.deepEqual(ids(book(['PR-1',['A','B'],true],['PR-2',['A','B'],false])),['PR-1']);
console.log('PASS: first visit, resume, order of steps and finished test')
