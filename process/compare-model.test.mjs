import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {outcome,MILLS,WAYS,MEASURES,START,changes,wayOf,evidenceLine} from './compare-model.mjs';
const page=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
// The page's own model, run with the same inputs.
const src=page.match(/function values\(\)\{(.*?)\}\r?\n/s)[1];
const page$=(way,flow)=>new Function('$','option','names',src)(id=>({value:{flow,cod:START.cod,capture:START.capture,reuse:START.reuse,scenario:'medium'}[id]}),way,['Conventional ponds','UASB + aerobic treatment','Integrated resource recovery']);
test('the comparison uses the same model as the simulator',()=>{for(const m of MILLS)for(const w of WAYS){const a=outcome(w.id,m.flow),b=page$(w.id,m.flow);assert.ok(Math.abs(a.residual-b.residual)<1e-6);assert.ok(Math.abs(a.gas-b.gas)<1e-6);assert.ok(Math.abs(a.water-b.water)<1e-6)}});
test('every bar fits its scale and the longest bar fills it',()=>{for(const q of MEASURES){const all=MILLS.flatMap(m=>WAYS.map(w=>outcome(w.id,m.flow)[q.id]));assert.ok(Math.max(...all)<=q.max+1e-6);assert.ok(Math.max(...all)>q.max*.98)}});
test('one changed thing is reported as one change',()=>{const a={scenario:'medium',pathway:'UASB + aerobic treatment',flow:300,cod:50000,capture:90,reuse:0};
 assert.deepEqual(changes(a,{...a,cod:80000}),['dirtiness (COD)|kekotoran (COD)']);
 assert.equal(changes(a,{...a,pathway:'Conventional ponds',capture:0}).length,1);
 assert.equal(changes(a,{...a,scenario:'large',flow:800}).length,1);
 assert.equal(changes(a,{...a,cod:1,flow:2}).length,2);assert.deepEqual(changes(null,a),[])});
test('a sentence from a run is not counted as a reason',()=>{assert.equal('Saya pilih UASB. Dalam percubaan 2, UASB + biogas meninggalkan 4,000 mg/L COD dalam air, dan 3,780 m³ metana ditangkap sehari. kerana murah'.replace(evidenceLine,''),'Saya pilih UASB. kerana murah');assert.equal('In run 1, Conventional ponds left 5,000 mg/L COD in the water. '.replace(evidenceLine,''),'')});
test('a saved name leads to its way',()=>{assert.equal(wayOf('Conventional ponds'),0);assert.equal(wayOf('UASB + aerobic treatment'),1);assert.equal(wayOf('Integrated resource recovery'),2)});
