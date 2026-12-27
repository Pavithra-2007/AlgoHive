const AlgoHiveHashTable = (() => {
  const minCapacity=4,maxCapacity=16;
  function create(capacity=8){return {capacity,slots:Array(capacity).fill(null),size:0,last:null};}
  function normalizeKey(key){
    if(!Number.isInteger(key))throw Error('Enter a whole-number key.');
    return key;
  }
  function hash(key,capacity){return ((key%capacity)+capacity)%capacity;}
  function insert(state,key){
    key=normalizeKey(key);
    const start=hash(key,state.capacity),probes=[];let firstDeleted=-1;
    for(let step=0;step<state.capacity;step++){
      const index=(start+step)%state.capacity,slot=state.slots[index];probes.push(index);
      if(slot&&slot.state==='occupied'&&slot.key===key){
        state.last={type:'insert-existing',key,start,index,probes};
        return {inserted:false,message:key+' is already stored at index '+index+'.'};
      }
      if(slot&&slot.state==='deleted'&&firstDeleted<0)firstDeleted=index;
      if(slot===null){
        const target=firstDeleted<0?index:firstDeleted;
        state.slots[target]={state:'occupied',key};state.size++;
        state.last={type:'insert',key,start,index:target,probes};
        return {inserted:true,message:'Hash '+key+' → '+start+'. '+(target===start?'Placed at the hash index.':'Collision resolved: placed at '+target+' after '+probes.length+' probes.')};
      }
    }
    if(firstDeleted>=0){
      state.slots[firstDeleted]={state:'occupied',key};state.size++;
      state.last={type:'insert',key,start,index:firstDeleted,probes};
      return {inserted:true,message:'Hash '+key+' → '+start+'. Reused deleted slot '+firstDeleted+' after '+probes.length+' probes.'};
    }
    state.last={type:'full',key,start,index:-1,probes};
    throw Error('The table is full. Increase capacity or delete a key.');
  }
  function search(state,key){
    key=normalizeKey(key);
    const start=hash(key,state.capacity),probes=[];
    for(let step=0;step<state.capacity;step++){
      const index=(start+step)%state.capacity,slot=state.slots[index];probes.push(index);
      if(slot===null){state.last={type:'search-miss',key,start,index:-1,probes};return {found:false,message:'Hash '+key+' → '+start+'. Stopped at empty index '+index+'; key not found.'};}
      if(slot.state==='occupied'&&slot.key===key){state.last={type:'search',key,start,index,probes};return {found:true,message:'Found '+key+' at index '+index+' after '+probes.length+' probe'+(probes.length===1?'':'s')+'.'};}
    }
    state.last={type:'search-miss',key,start,index:-1,probes};
    return {found:false,message:key+' was not found after checking every slot.'};
  }
  function remove(state,key){
    const result=search(state,key);
    if(!result.found)return {removed:false,message:result.message};
    const {index,probes,start}=state.last;
    state.slots[index]={state:'deleted'};state.size--;
    state.last={type:'delete',key,start,index,probes};
    return {removed:true,message:'Deleted '+key+' at index '+index+'. The slot stays marked deleted so searches can probe past it.'};
  }
  function resize(state,capacity){
    if(!Number.isInteger(capacity)||capacity<minCapacity||capacity>maxCapacity)throw Error('Capacity must be between '+minCapacity+' and '+maxCapacity+'.');
    if(state.size>capacity)throw Error('Capacity must be at least '+state.size+' to keep all stored keys.');
    const keys=state.slots.filter(slot=>slot&&slot.state==='occupied').map(slot=>slot.key);
    const next=create(capacity);keys.forEach(key=>insert(next,key));next.last=null;
    state.capacity=next.capacity;state.slots=next.slots;state.size=next.size;state.last=null;
  }
  function clear(state){state.slots=Array(state.capacity).fill(null);state.size=0;state.last=null;}
  return {create,insert,search,remove,resize,clear,hash,minCapacity,maxCapacity};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveHashTable;
