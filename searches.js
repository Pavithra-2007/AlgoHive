const AlgoHiveSearch = (() => {
  const probe=(a,i,target,lo,hi)=>({type:'compare',indices:[i],search:true,value:a[i],target,lo,hi});
  function* binaryRange(a,target,lo,hi){
    while(lo<=hi){
      const mid=Math.floor((lo+hi)/2);
      yield probe(a,mid,target,lo,hi);
      if(a[mid]===target)return mid;
      if(a[mid]<target)lo=mid+1;
      else hi=mid-1;
    }
    return -1;
  }
  function* linear(a,target){
    for(let i=0;i<a.length;i++){
      yield probe(a,i,target,i,a.length-1);
      if(a[i]===target)return i;
    }
    return -1;
  }
  function* binary(a,target){return yield* binaryRange(a,target,0,a.length-1);}
  function* jump(a,target){
    if(!a.length)return -1;
    const jumpSize=Math.max(1,Math.floor(Math.sqrt(a.length)));
    let start=0,end=Math.min(jumpSize,a.length);
    while(start<a.length){
      yield probe(a,end-1,target,start,end-1);
      if(a[end-1]>=target)break;
      start=end;end=Math.min(end+jumpSize,a.length);
    }
    for(let i=start;i<end;i++){
      yield probe(a,i,target,start,end-1);
      if(a[i]===target)return i;
      if(a[i]>target)return -1;
    }
    return -1;
  }
  function* exponential(a,target){
    if(!a.length)return -1;
    yield probe(a,0,target,0,a.length-1);
    if(a[0]===target)return 0;
    let bound=1;
    while(bound<a.length){
      yield probe(a,bound,target,Math.floor(bound/2),Math.min(bound,a.length-1));
      if(a[bound]>=target)break;
      bound*=2;
    }
    return yield* binaryRange(a,target,Math.floor(bound/2),Math.min(bound,a.length-1));
  }
  function* interpolation(a,target){
    let lo=0,hi=a.length-1;
    while(lo<=hi&&target>=a[lo]&&target<=a[hi]){
      if(a[lo]===a[hi]){
        yield probe(a,lo,target,lo,hi);
        return a[lo]===target?lo:-1;
      }
      const pos=lo+Math.floor((target-a[lo])*(hi-lo)/(a[hi]-a[lo]));
      yield probe(a,pos,target,lo,hi);
      if(a[pos]===target)return pos;
      if(a[pos]<target)lo=pos+1;
      else hi=pos-1;
    }
    return -1;
  }
  function wrap(run){
    return function* (a,target){
      const index=yield* run(a,target);
      yield {type:index<0?'miss':'found',indices:index<0?[]:[index],search:true,target};
      return index;
    };
  }
  const entries=[
    ['linear','Linear search',linear,false,'Checks each element from the beginning until it finds the target or reaches the end.','O(1)','O(n)','O(n)'],
    ['binary','Binary search',binary,true,'Compares the target with the middle element of a sorted array, then discards the half that cannot contain it.','O(1)','O(log n)','O(log n)'],
    ['jump','Jump search',jump,true,'Jumps through a sorted array in blocks of about the square root of its length, then scans the matching block.','O(1)','O(√n)','O(√n)'],
    ['exponential','Exponential search',exponential,true,'Doubles the search boundary until it brackets the target, then uses binary search within that range.','O(1)','O(log n)','O(log n)'],
    ['interpolation','Interpolation search',interpolation,true,'Estimates the target position from the values at the ends of a sorted array. With roughly uniform values, average time is O(log log n).','O(1)','O(log log n)*','O(n)']
  ];
  return entries.map(([id,name,run,sorted,description,best,average,worst])=>({
    id,name,run:wrap(run),sorted,description,best,average,worst,space:'O(1)',kind:'search'
  }));
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveSearch;
