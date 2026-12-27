const test=require('node:test');
const assert=require('node:assert/strict');
const searches=require('./searches.js');

for(const search of searches){
  test(search.name+' finds present targets and reports misses',()=>{
    const cases=[[],[7],[2,2,2],[1,3,3,6,9],Array.from({length:80},(_,i)=>i*3)];
    if(!search.sorted)cases.push([8,2,5,1,8]);
    for(const a of cases){
      for(const target of [-1,0,1,2,3,5,7,8,9,100,237,999]){
        const iter=search.run(a,target);
        let result=iter.next(),last,steps=0;
        while(!result.done){
          last=result.value;
          assert.ok(last.indices.every(i=>i>=0&&i<a.length));
          assert.ok(++steps<1000,'search must terminate');
          result=iter.next();
        }
        if(a.includes(target)){
          assert.equal(a[result.value],target);
          assert.equal(last.type,'found');
        }else{
          assert.equal(result.value,-1);
          assert.equal(last.type,'miss');
        }
      }
    }
  });
}
