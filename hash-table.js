const AlgoHiveHashTableUI = (() => {
  const el=id=>document.getElementById(id);
  let state=AlgoHiveHashTable.create(8);
  function render(message){
    const visual=el('hashTableVisual');visual.replaceChildren();
    state.slots.forEach((slot,index)=>{
      const item=document.createElement('div');item.className='hash-slot';item.setAttribute('role','listitem');
      if(slot===null)item.classList.add('is-empty');
      else if(slot.state==='deleted')item.classList.add('is-deleted');
      else item.classList.add('is-occupied');
      const last=state.last;
      if(last&&last.probes.includes(index))item.classList.add('is-probed');
      if(last&&last.index===index){
        if(last.type==='insert')item.classList.add('is-inserted');
        else if(last.type==='search'||last.type==='insert-existing')item.classList.add('is-found');
        else if(last.type==='delete')item.classList.add('is-deleted-target');
      }
      const label=document.createElement('span');label.className='hash-slot-index';label.textContent='INDEX '+index;
      const value=document.createElement('strong');value.className='hash-slot-value';
      value.textContent=slot===null?'EMPTY':slot.state==='deleted'?'DELETED':String(slot.key);
      const stateLabel=document.createElement('span');stateLabel.className='hash-slot-state';
      stateLabel.textContent=slot===null?'available':slot.state==='deleted'?'tombstone':'key';
      item.append(label,value,stateLabel);visual.append(item);
    });
    el('hashTableCount').textContent=state.size+' / '+state.capacity+' keys';
    el('hashTableFormula').textContent=state.last&&Number.isInteger(state.last.key)
      ?'Hash function: index = '+state.last.key+' mod '+state.capacity+' = '+state.last.start
      :'Hash function: index = key mod capacity';
    el('hashTableStatus').textContent=message;
    el('hashTableProbeHint').textContent=state.last&&state.last.probes.length
      ?'Probe order: '+state.last.probes.join(' → ')+'. Linear probing checks the next slot after a collision.'
      :'Insert two keys with the same hash index to watch linear probing resolve a collision.';
    el('hashTableSearch').disabled=state.size===0;
    el('hashTableDelete').disabled=state.size===0;
    el('hashTableInsert').disabled=state.size===state.capacity;
    el('hashTableCapacity').value=state.capacity;
    visual.setAttribute('aria-label','Hash table with '+state.capacity+' slots and '+state.size+' stored keys');
  }
  function readKey(){
    const raw=el('hashTableKey').value.trim();
    if(!raw)throw Error('Enter an integer key first.');
    const key=Number(raw);
    if(!Number.isSafeInteger(key))throw Error('Enter a whole-number key.');
    return key;
  }
  function run(operation){
    try{
      const key=readKey();let result;
      if(operation==='insert')result=AlgoHiveHashTable.insert(state,key);
      else if(operation==='search')result=AlgoHiveHashTable.search(state,key);
      else result=AlgoHiveHashTable.remove(state,key);
      render(result.message);
    }catch(error){render(error.message);}
  }
  el('hashTableInsert').addEventListener('click',()=>run('insert'));
  el('hashTableSearch').addEventListener('click',()=>run('search'));
  el('hashTableDelete').addEventListener('click',()=>run('delete'));
  el('hashTableClear').addEventListener('click',()=>{AlgoHiveHashTable.clear(state);render('Hash table cleared.');});
  el('hashTableCapacity').addEventListener('change',()=>{
    try{
      const capacity=Number(el('hashTableCapacity').value);
      AlgoHiveHashTable.resize(state,capacity);render('Capacity set to '+capacity+'. Existing keys were rehashed.');
    }catch(error){el('hashTableCapacity').value=state.capacity;render(error.message);}
  });
  function show(){state=AlgoHiveHashTable.create(Number(el('hashTableCapacity').value)||8);AlgoHiveStructureCodeUI.show('hashTable');render('Ready. Insert a key to begin.');}
  return {show};
})();
