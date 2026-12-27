const test=require('node:test');
const assert=require('node:assert/strict');
const sorts=require('./sorts.js');
const engine=require('./race-engine.js');

test('Race lanes use independent copies and advance one event per round',()=>{
  const input=[8,3,6,1,4];
  const race=engine.create([sorts[0],sorts[1]],input);
  assert.notEqual(race.lanes[0].values,race.lanes[1].values);
  engine.step(race);
  assert.ok(race.lanes.every(lane=>lane.steps===1));
  assert.deepEqual(input,[8,3,6,1,4]);
});

test('Race completes, counts operations and reports the fewest steps',()=>{
  for(const sort of sorts){
    const race=engine.create([sort,sort],[9,2,8,1,4,4]);
    let rounds=0;
    while(!engine.result(race)){
      engine.step(race);
      assert.ok(++rounds<10000);
    }
    assert.equal(engine.result(race).length,2);
    for(const lane of race.lanes){
      assert.deepEqual(lane.values,[1,2,4,4,8,9]);
      assert.ok(lane.steps>=lane.comparisons+lane.writes);
    }
  }
});

test('Race identifies a winner by visualized steps',()=>{
  const quick=sorts.find(s=>s.id==='quick');
  const bubble=sorts.find(s=>s.id==='bubble');
  const race=engine.create([quick,bubble],[9,8,7,6,5,4,3,2,1]);
  while(!engine.result(race))engine.step(race);
  const min=Math.min(...race.lanes.map(l=>l.steps));
  assert.deepEqual(engine.result(race),race.lanes.filter(l=>l.steps===min).map(l=>l.algorithm.id));
});
