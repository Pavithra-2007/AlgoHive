const AlgoHiveLinkedList = (() => {
  function create(capacity=8){return {items:[],capacity,last:null};}
  function valueOf(value){
    const item=String(value??'').trim();
    if(!item)throw Error('Enter a value first.');
    return item;
  }
  function apply(state,operation,value){
    if(!state||!Array.isArray(state.items))throw Error('Create a linked list first.');
    if(operation==='append'||operation==='prepend'){
      const item=valueOf(value);
      if(state.items.length>=state.capacity)throw Error('The linked list is full. Increase its capacity to add another node.');
      if(operation==='append')state.items.push(item);else state.items.unshift(item);
      const index=operation==='append'?state.items.length-1:0;
      state.last={type:operation,index,value:item};
      return {ok:true,message:'Added '+item+' to the '+(operation==='append'?'tail':'head')+'.'};
    }
    if(operation==='remove'){
      const item=valueOf(value),index=state.items.indexOf(item);
      if(index<0)throw Error(item+' is not in the linked list.');
      state.items.splice(index,1);state.last={type:'remove',index,value:item};
      return {ok:true,message:'Removed '+item+' from node '+index+'.'};
    }
    if(operation==='find'){
      const item=valueOf(value),index=state.items.indexOf(item);
      if(index<0){state.last=null;return {ok:false,index:-1,message:'Could not find '+item+'.'};}
      state.last={type:'find',index,value:item};
      return {ok:true,index,message:'Found '+item+' at node '+index+'.'};
    }
    throw Error('Choose a valid linked list operation.');
  }
  return {create,apply};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveLinkedList;
