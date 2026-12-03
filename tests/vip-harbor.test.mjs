import test from 'node:test';
import assert from 'node:assert/strict';
import { cellsFor, deliver, fits, portCount, readCargoDraft, routeHint, voyageFor } from '../src/features/games/harbor/model.ts';
import { readLedger } from '../src/features/games/smoothie/model.ts';

test('every port and mirrored return trip can be packed and credited exactly once',()=>{
  let wallet=readLedger('{"served":3,"races":1,"coins":4}');
  assert.equal(wallet.voyages,0);
  for(let n=0;n<portCount*2;n++){
    const v=voyageFor(n), cargo=[];
    for(let piece=v.pieces.length-1;piece>=0;piece--){
      const berth=routeHint(v,cargo,piece);
      assert.ok(berth,v.port.en); assert.ok(fits(v,cargo,berth));
      cargo.push(berth);
    }
    const covered=new Set(cargo.flatMap(p=>cellsFor(v,p).map(([x,y])=>x+','+y)));
    assert.equal(covered.size,v.chart.join('').replaceAll('.','').length);
    assert.equal(deliver(wallet,n,cargo.slice(1)),wallet);
    const paid=deliver(wallet,n,cargo);
    assert.equal(paid.coins,wallet.coins+v.reward);assert.equal(paid.earnedCoins,wallet.earnedCoins);
    assert.equal(deliver(paid,n,cargo),paid);
    wallet=readLedger(JSON.stringify(paid));assert.equal(wallet.voyages,n+1);
  }
});
test('crates cannot overlap, leave the deck, or be restored into another voyage',()=>{
  const v=voyageFor(0), p=routeHint(v,[],0);
  assert.ok(p);assert.equal(fits(v,[p],p),false);
  assert.equal(fits(v,[],{...p,x:-1}),false);
  const raw=JSON.stringify({number:0,placed:[p]});
  assert.deepEqual(readCargoDraft(raw,0,v),[p]);assert.deepEqual(readCargoDraft(raw,1,v),[]);
  for(const invalid of ['{',JSON.stringify({number:0,placed:[null]}),JSON.stringify({number:0,placed:[p,p]})])
    assert.deepEqual(readCargoDraft(invalid,0,v),[]);
  const deadEnd={piece:0,x:1,y:0,turn:0};
  assert.ok(fits(v,[],deadEnd));assert.equal(routeHint(v,[deadEnd],1),undefined);
});
test('the cold berth stays reserved for lettuce and the hint respects it',()=>{
  const v=voyageFor(4), [x,y]=v.chilled;
  assert.equal(fits(v,[],{piece:3,x,y,turn:0}),false);
  const berth=routeHint(v,[],1);
  assert.ok(cellsFor(v,berth).some(([cx,cy])=>cx===x && cy===y));
});
