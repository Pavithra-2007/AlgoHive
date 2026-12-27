const AlgoHive = (() => {
  const compare = (i,j,left,right) => ({type:'compare', indices:[i,j], operands:[left,right]});
  const write = (a,i,v) => { a[i]=v; return {type:'write',indices:[i],value:v}; };
  function* at(iterator,line) { for(const event of iterator)yield {...event,line}; }
  function* swap(a,i,j) {
    if(i===j) return;
    const v=a[i]; yield write(a,i,a[j]); yield {...write(a,j,v),line:4};
  }
  function* bubble(a) {
    for(let end=a.length-1;end>0;end--) {
      let changed=false;
      for(let i=0;i<end;i++){yield compare(i,i+1,a[i],a[i+1]);if(a[i]>a[i+1]){yield* swap(a,i,i+1);changed=true;}}
      if(!changed) break;
    }
  }
  function* selection(a) {
    for(let i=0;i<a.length-1;i++){
      let m=i;
      for(let j=i+1;j<a.length;j++){yield compare(m,j,a[m],a[j]);if(a[j]<a[m])m=j;}
      yield* swap(a,i,m);
    }
  }
  function* insertion(a) {
    for(let i=1;i<a.length;i++){
      const v=a[i];let j=i-1;
      while(j>=0){yield compare(j,i,a[j],v);if(a[j]<=v)break;yield write(a,j+1,a[j]);j--;}
      if(j+1!==i)yield {...write(a,j+1,v),line:4};
    }
  }
  function* quick(a) {
    const stack=[[0,a.length-1]];
    while(stack.length){
      const [lo,hi]=stack.pop();if(lo>=hi)continue;
      const mid=Math.floor((lo+hi)/2);
      yield* at(swap(a,mid,hi),3);
      const pivot=a[hi];let p=lo;
      for(let j=lo;j<hi;j++){yield compare(j,hi,a[j],a[hi]);if(a[j]<pivot){yield* at(swap(a,p,j),5);p++;}}
      yield* at(swap(a,p,hi),6);
      stack.push([p+1,hi],[lo,p-1]);
    }
  }
  function* merge(a) {
    function* visit(lo,hi) {
      if(hi-lo<=1)return;
      const mid=Math.floor((lo+hi)/2);
      const range={lo,mid,hi};
      yield {type:'split',indices:[],merge:{...range,phase:'split'}};
      yield* visit(lo,mid);
      yield* visit(mid,hi);
      const left=a.slice(lo,mid),right=a.slice(mid,hi),output=[];
      let i=0,j=0,k=lo;
      const state=phase=>({...range,phase,left,right,output:output.slice(),i,j});
      yield {type:'merge',indices:[],merge:state('merge')};
      while(i<left.length&&j<right.length){
        yield {...compare(lo+i,mid+j,left[i],right[j]),merge:state('compare')};
        const value=left[i]<=right[j]?left[i++]:right[j++];
        output.push(value);
        yield {...write(a,k++,value),line:7,merge:state('write')};
      }
      while(i<left.length){
        const value=left[i++];output.push(value);
        yield {...write(a,k++,value),line:7,merge:state('write')};
      }
      while(j<right.length){
        const value=right[j++];output.push(value);
        yield {...write(a,k++,value),line:7,merge:state('write')};
      }
    }
    yield* visit(0,a.length);
  }
  function* heap(a) {
    function* sift(n,i){
      while(true){
        let largest=i,l=2*i+1,r=l+1;
        if(l<n){yield compare(l,largest,a[l],a[largest]);if(a[l]>a[largest])largest=l;}
        if(r<n){yield compare(r,largest,a[r],a[largest]);if(a[r]>a[largest])largest=r;}
        if(largest===i)return;
        yield* swap(a,i,largest);i=largest;
      }
    }
    for(let i=Math.floor(a.length/2)-1;i>=0;i--)yield* sift(a.length,i);
    for(let n=a.length-1;n>0;n--){yield* at(swap(a,0,n),2);yield* sift(n,0);}
  }
  function* shell(a) {
    for(let gap=Math.floor(a.length/2);gap>0;gap=Math.floor(gap/2)){
      for(let i=gap;i<a.length;i++){
        const v=a[i];let j=i;
        while(j>=gap){yield compare(j-gap,j,a[j-gap],v);if(a[j-gap]<=v)break;yield write(a,j,a[j-gap]);j-=gap;}
        if(j!==i)yield write(a,j,v);
      }
    }
  }
  function* cocktail(a) {
    let lo=0,hi=a.length-1,changed=true;
    while(changed&&lo<hi){
      changed=false;
      for(let i=lo;i<hi;i++){yield compare(i,i+1,a[i],a[i+1]);if(a[i]>a[i+1]){yield* swap(a,i,i+1);changed=true;}}
      hi--;if(!changed)break;changed=false;
      for(let i=hi;i>lo;i--){yield compare(i-1,i,a[i-1],a[i]);if(a[i-1]>a[i]){yield* swap(a,i-1,i);changed=true;}}
      lo++;
    }
  }
  function* comb(a) {
    let gap=a.length,changed=true;
    while(gap>1||changed){
      gap=Math.max(1,Math.floor(gap/1.3));changed=false;
      for(let i=0;i+gap<a.length;i++){yield compare(i,i+gap,a[i],a[i+gap]);if(a[i]>a[i+gap]){yield* swap(a,i,i+gap);changed=true;}}
    }
  }
  function* gnome(a) {
    let i=1;
    while(i<a.length){
      yield compare(i-1,i,a[i-1],a[i]);
      if(a[i-1]<=a[i])i++;
      else{yield* swap(a,i-1,i);i=Math.max(1,i-1);}
    }
  }
  function* counting(a) {
    const counts=Array(Math.max(...a)+1).fill(0);
    for(let i=0;i<a.length;i++){yield {type:'read',indices:[i]};counts[a[i]]++;}
    let k=0;
    for(let v=0;v<counts.length;v++)while(counts[v]-->0)yield write(a,k++,v);
  }
  function* radix(a) {
    const max=Math.max(...a);
    for(let exp=1;Math.floor(max/exp)>0;exp*=10){
      const buckets=Array.from({length:10},()=>[]);
      for(let i=0;i<a.length;i++){yield {type:'read',indices:[i]};buckets[Math.floor(a[i]/exp)%10].push(a[i]);}
      let k=0;for(const b of buckets)for(const v of b)yield write(a,k++,v);
    }
  }
  const entries=[
    ['quick','Quick sort',quick,'Partitions around a pivot, then sorts each side. This implementation chooses the middle element as the pivot.','O(n log n)','O(n log n)','O(n²)','O(n)'],
    ['merge','Merge sort',merge,'Splits the array into halves, sorts each half, then merges the sorted halves using temporary arrays.','O(n log n)','O(n log n)','O(n log n)','O(n)'],
    ['heap','Heap sort',heap,'Builds a max heap and repeatedly moves the largest value to the end.','O(n log n)','O(n log n)','O(n log n)','O(1)'],
    ['insertion','Insertion sort',insertion,'Inserts each value into the sorted prefix by shifting larger values.','O(n)','O(n²)','O(n²)','O(1)'],
    ['selection','Selection sort',selection,'Finds the smallest remaining value and places it at the start of the unsorted portion.','O(n²)','O(n²)','O(n²)','O(1)'],
    ['bubble','Bubble sort',bubble,'Repeatedly swaps adjacent values that are out of order, stopping when a pass makes no swaps.','O(n)','O(n²)','O(n²)','O(1)'],
    ['shell','Shell sort',shell,'Sorts values separated by a shrinking gap, ending with ordinary insertion sort.','O(n log n)','Gap dependent','O(n²)','O(1)'],
    ['cocktail','Cocktail sort',cocktail,'A bidirectional bubble sort that moves large values right and small values left.','O(n)','O(n²)','O(n²)','O(1)'],
    ['comb','Comb sort',comb,'Compares values across a shrinking gap to move misplaced values quickly.','O(n log n)','Gap dependent','O(n²)','O(1)'],
    ['gnome','Gnome sort',gnome,'Walks forward through ordered pairs and swaps backward when it finds an inversion.','O(n)','O(n²)','O(n²)','O(1)'],
    ['counting','Counting sort',counting,'Counts occurrences of each nonnegative integer and writes values in order. Cyan marks reads for counting.','O(n + k)','O(n + k)','O(n + k)','O(k)'],
    ['radix','Radix sort',radix,'Groups nonnegative integers by each decimal digit, from least to most significant. Cyan marks bucket reads.','O(dn)','O(dn)','O(dn)','O(n)']
  ];
  return entries.map(([id,name,run,description,best,average,worst,space])=>({id,name,run,description,best,average,worst,space}));
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHive;

