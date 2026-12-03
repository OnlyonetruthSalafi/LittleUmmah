import test from 'node:test';
import assert from 'node:assert/strict';
import { activateItem, advance, circuits, gridStart, makeTrack, onTrack, placing } from '../src/features/games/race/driving.ts';
import { finishRace } from '../src/features/games/race/course.ts';
import { readLedger } from '../src/features/games/smoothie/model.ts';

function lap(track, steer, dt=1/60) {
  const s=gridStart();
  for(let frame=0;frame<100/dt && !s.finish;frame++)advance(track,s,steer(s),dt);
  assert.equal(s.finish,true);
  return s;
}
for(const [index,circuit] of circuits.entries()){
  test(circuit.name.en+' can be finished hands-free and won using its boost pads',()=>{
    const track=makeTrack(index);
    const novice=lap(track,()=>0);
    const driver=lap(track,s=>{
      const pad=track.pads[s.pads];
      return pad?Math.sign(pad.side-s.side)*Number(Math.abs(pad.side-s.side)>.16):0;
    });
    assert.equal(driver.hits,track.pads.length);
    assert.equal(placing(driver),1);
    assert.ok(driver.time<novice.time);
    assert.deepEqual(onTrack(track,0),onTrack(track,track.length));
    assert.ok(Math.abs(lap(track,()=>0,1/30).time-novice.time)<.001);
    const shoulder=lap(track,()=>1);
    assert.ok(shoulder.time>novice.time);
  });
}
test('replaying a circuit keeps the fastest lap and a duplicate finish cannot award more coins',()=>{
  const legacy=readLedger('{"served":3,"coins":2}');
  const win=finishRace(legacy,0,{circuit:2,ms:32000});
  assert.deepEqual(win.raceBests,[0,0,32000,0,0]);
  assert.deepEqual(finishRace(win,0,{circuit:2,ms:31000}),win);
  const replay=finishRace(win,1,{circuit:2,ms:33000});
  assert.deepEqual(replay.raceBests,win.raceBests);
  assert.equal(replay.coins,legacy.coins+12);
  assert.deepEqual(finishRace(replay,2,{circuit:2,ms:29000}).raceBests,[0,0,29000,0,0]);
  assert.deepEqual(finishRace(replay,2,{circuit:99,ms:2}),replay);
});

test('each racing distance counts crossings, reopens pickups and credits only the completed race',()=>{
  const track=makeTrack(4);
  for(const laps of [1,2,3]){
    const s=gridStart(laps),splits=[];
    let lastCrossing=0;
    for(let frame=0;frame<16000 && !s.finish;frame++){
      advance(track,s,0,1/60);
      if(s.lapStart!==lastCrossing){
        splits.push(s.lapStart-lastCrossing);lastCrossing=s.lapStart;
        assert.equal(s.finish,splits.length===laps);
      }
    }
    assert.equal(s.distance,laps*track.length);
    assert.equal(splits.length,laps);assert.equal(s.bestLap,Math.min(...splits));
    assert.equal(s.pickups,laps*track.pickups.length);assert.equal(s.pads,laps*track.pads.length);
    const legacy=readLedger('{"served":2,"coins":3,"raceBests":[40000,35000,37000]}');
    const result={laps,circuit:4,ms:Math.round(s.bestLap*1000)};
    const paid=finishRace(legacy,0,result);
    assert.equal(paid.coins,3+laps*track.pads.length);assert.equal(paid.races,1);
    assert.deepEqual(readLedger(JSON.stringify(paid)).raceBests,[40000,35000,37000,0,result.ms]);
    assert.equal(finishRace(paid,0,result),paid);
  }
});
test('collectible stored in one slot can help a trailing kart pass and a leader maintain speed',()=>{
  const track=makeTrack(3);
  const s=gridStart();
  while(!s.pickups)advance(track,s,0,1/60);
  assert.equal(s.item,'rally');
  const baseline=structuredClone(s),before=placing(s);
  assert.equal(activateItem(s),true);assert.equal(activateItem(s),false);
  for(let i=0;i<300;i++){advance(track,s,0,1/60);advance(track,baseline,0,1/60);}
  assert.ok(s.distance>baseline.distance+15);assert.ok(placing(s)<before);assert.equal(s.activeItem,null);
  while(s.pickups<2)advance(track,s,0,1/60);
  assert.equal(s.item,'turbo');
  while(s.pickups<3)advance(track,s,0,1/60);
  assert.equal(s.item,'turbo');assert.equal(activateItem(s),true);
  for(let i=0;i<80;i++)advance(track,s,0,1/60);
  assert.ok(s.speed>16);
  const missed=gridStart();while(!missed.pickups)advance(track,missed,1,1/60);
  assert.equal(missed.item,null);
});
