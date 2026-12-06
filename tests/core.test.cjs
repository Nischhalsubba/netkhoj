const test=require('node:test');const assert=require('node:assert/strict');const core=require('../core.js');
const offers=[{id:'a',isp:'A',speed:200,months:12,price:12000,eligibility:'new'},{id:'b',isp:'B',speed:400,months:12,price:18000,eligibility:'renewal'},{id:'c',isp:'C',speed:100,months:3,price:3000,eligibility:'unspecified'}];
test('filters minimum speed and eligibility without treating unknown as eligible',()=>assert.deepEqual(core.filter(offers,{minSpeed:200,eligibility:'new'}).map(x=>x.id),['a']));
test('filters duration and budget',()=>assert.deepEqual(core.filter(offers,{months:3,budget:3500}).map(x=>x.id),['c']));
test('monthly equivalent',()=>assert.equal(core.monthly(offers[0]),1000));
test('unknown cost remains null',()=>assert.equal(core.monthly({price:null,months:12}),null));
test('projected costs',()=>assert.equal(core.ownership(23760,20500,3),64760));
test('unknown renewal does not produce projection',()=>assert.equal(core.ownership(23760,null,3),null));
test('unknown first payment stays unknown',()=>assert.equal(core.ownership(null,20500,1),null));
test('invalid periods rejected',()=>assert.equal(core.ownership(10,10,0),null));
test('sort fastest',()=>assert.deepEqual(core.filter(offers,{sort:'speed'}).map(x=>x.id),['b','a','c']));
test('search matches provider',()=>assert.deepEqual(core.filter(offers,{query:'b'}).map(x=>x.id),['b']));
test('zero budget is a real ceiling',()=>assert.deepEqual(core.filter(offers,{budget:0}),[]));
test('negative budget returns no results',()=>assert.deepEqual(core.filter(offers,{budget:-1}),[]));
test('unlimited budget is represented by null',()=>assert.equal(core.filter(offers,{budget:null}).length,3));
test('price basis is a strict filter',()=>assert.deepEqual(core.filter([{...offers[0],basis:'subscription'},{...offers[1],basis:'new connection total'}],{basis:'subscription'}).map(x=>x.id),['a']));
test('invalid speed is excluded',()=>assert.deepEqual(core.filter([{...offers[0],speed:0}],{}),[]));
test('invalid duration is excluded',()=>assert.deepEqual(core.filter([{...offers[0],months:0}],{}),[]));

test('v0.17 defaults all terms and bases, round-trips 100 selected IDs',()=>{assert.equal(core.defaults.months,'0');assert.equal(core.defaults.basis,'');const ids=Array.from({length:100},(_,i)=>'o'+i);const state={...core.defaults,months:'1,3,12',group:'price',selected:ids};const decoded=core.decodeState(core.encodeState(state),ids);assert.deepEqual(decoded.selected,ids);assert.equal(decoded.months,'1,3,12');assert.equal(decoded.group,'price')});
test('multiple duration filters and explicit none',()=>{assert.equal(core.filter(offers,{months:[3,12]}).length,3);assert.deepEqual(core.filter(offers,{months:[]}),[])});
test('package grouping retains terms and separates price bases',()=>{const rows=[{...offers[0],basis:'subscription',variant:'Fiber'},{...offers[0],id:'d',months:3,basis:'subscription',variant:'Fiber'},{...offers[0],id:'e',basis:'new connection total',variant:'Fiber'}];const groups=core.packageGroups(rows,'price');assert.equal(groups.length,2);assert.deepEqual(groups.find(g=>g.rows.length===2).rows.map(o=>o.months),[3,12]);assert.equal(core.difference(['NA','same','same']),false);assert.equal(core.difference(['a','b']),true)});

test('provider selector matches exact names independently of search and shares URL state',()=>{assert.deepEqual(core.filter(offers,{provider:'A',query:'a'}).map(x=>x.id),['a']);assert.deepEqual(core.filter(offers,{provider:'B',query:'a'}),[]);assert.equal(core.decodeState(core.encodeState({...core.defaults,provider:'Nepal Telecom'})).provider,'Nepal Telecom')});

test('v0.18 monthly budget is distinct from total and provider sort is deterministic',()=>{assert.deepEqual(core.filter(offers,{budget:1100,budgetBasis:'monthly',sort:'provider'}).map(o=>o.id),['a','c']);assert.deepEqual(core.filter(offers,{budget:1100,budgetBasis:'total'}),[]);assert.equal(core.decodeState(core.encodeState({...core.defaults,budgetBasis:'total'})).budgetBasis,'total')});

test('legacy shared budget keeps term-payment meaning; new monthly links encode basis',()=>{assert.equal(core.decodeState('?budget=1000').budgetBasis,'total');const q=core.encodeState({...core.defaults,budget:'1000'});assert.equal(new URLSearchParams(q).get('budgetBasis'),'monthly');assert.equal(core.decodeState(q).budgetBasis,'monthly')});
