const AlgoHiveStructures = (() => {
  function create(kind,capacity=8){return {kind,capacity,items:[],operations:0,last:null};}
  function apply(state,operation,value){
    if(!state||!['stack','queue'].includes(state.kind))throw Error('Choose a valid structure.');
    if(operation==='push'||operation==='enqueue'){
      const expected=state.kind==='stack'?'push':'enqueue';
      if(operation!==expected)throw Error('That operation is not available for this structure.');
      const item=String(value??'').trim();
      if(!item)throw Error('Enter a value first.');
      if(state.items.length>=state.capacity)throw Error('The structure is full.');
      state.items.push(item);state.last={type:operation,value:item};state.operations++;
      return {ok:true,message:state.kind==='stack'?'Pushed '+item+' onto the stack.':'Enqueued '+item+' at the rear.'};
    }
    const expected=state.kind==='stack'?'pop':'dequeue';
    if(operation!==expected)throw Error('That operation is not available for this structure.');
    if(!state.items.length)throw Error('The structure is empty.');
    const item=state.kind==='stack'?state.items.pop():state.items.shift();
    state.last={type:operation,value:item};state.operations++;
    return {ok:true,message:state.kind==='stack'?'Popped '+item+' from the top.':'Dequeued '+item+' from the front.'};
  }
  return {create,apply};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveStructures;
