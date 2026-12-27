const test=require('node:test');
const assert=require('node:assert/strict');
const learning=require('./learning.js');
const sorts=require('./sorts.js');
const searches=require('./searches.js');

test('Custom arrays accept supported integers and reject invalid input',()=>{
  assert.deepEqual(learning.parseArray('8, 0  100, 3'),[8,0,100,3]);
  for(const input of ['', '3', '1, -2', '1, 101', '1, 2.5', '1, hello']){
    assert.throws(()=>learning.parseArray(input));
  }
  assert.throws(()=>learning.parseArray('1,2,3',2));
});

test('Every algorithm has a walkthrough with valid line mappings',()=>{
  for(const algorithm of [...sorts,...searches]){
    const guide=learning.guides[algorithm.id];
    assert.ok(guide,algorithm.id);
    for(const line of Object.values(guide[1]))assert.ok(line>=0&&line<guide[0].length);
    const values=[1,3,5,7,9];
    for(const event of algorithm.run(values,5)){
      const line=event.line??guide[1][event.type];
      assert.ok(Number.isInteger(line)&&line>=0&&line<guide[0].length,algorithm.id+': '+event.type);
    }
  }
});
