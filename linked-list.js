const AlgoHiveLinkedListUI = (() => {
  const el=id=>document.getElementById(id);
  let state=AlgoHiveLinkedList.create(8),history=[];
  function render(message){
    const visual=el('linkedListVisual');
    visual.replaceChildren();
    if(!state.items.length){
      const empty=document.createElement('p');empty.className='linked-list-empty';empty.textContent='The list is empty. Add a value to create the head node.';visual.append(empty);
    }else{
      const addressAt=index=>'0x'+(0x100+index*0x10).toString(16).toUpperCase();
      const head=document.createElement('span');head.className='linked-list-endpoint';head.textContent='HEAD → '+addressAt(0);visual.append(head);
      state.items.forEach((value,index)=>{
        const node=document.createElement('div');
        const recent=state.last&&state.last.index===index;
        node.className='linked-node'+(recent&&state.last.type!=='remove'?' is-active':'')+(recent&&state.last.type==='find'?' is-found':'');
        node.setAttribute('role','listitem');
        const address=document.createElement('span');address.className='linked-node-address';address.textContent=addressAt(index);
        const fields=document.createElement('div');fields.className='linked-node-fields';
        const data=document.createElement('div');data.className='linked-node-field linked-node-data';
        const dataLabel=document.createElement('span');dataLabel.textContent='DATA';
        const content=document.createElement('strong');content.textContent=value;
        data.append(dataLabel,content);
        const pointer=document.createElement('div');pointer.className='linked-node-field linked-node-pointer';
        const pointerLabel=document.createElement('span');pointerLabel.textContent='NEXT ADDRESS';
        const target=document.createElement('strong');target.textContent=index<state.items.length-1?addressAt(index+1):'NULL';
        pointer.append(pointerLabel,target);fields.append(data,pointer);node.append(address,fields);visual.append(node);
        if(index<state.items.length-1){
          const arrow=document.createElement('span');arrow.className='linked-list-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='→';visual.append(arrow);
        }
      });
    }
    el('linkedListCount').textContent=state.items.length+' / '+state.capacity;
    el('linkedListStatus').textContent=message;
    el('linkedListHistory').replaceChildren(...history.slice(-6).reverse().map(line=>{
      const item=document.createElement('li');item.textContent=line;return item;
    }));
    const full=state.items.length>=state.capacity;
    el('linkedListAppend').disabled=full;el('linkedListPrepend').disabled=full;
    el('linkedListRemove').disabled=!state.items.length;el('linkedListFind').disabled=!state.items.length;
    el('linkedListCapacity').value=state.capacity;
  }
  function perform(operation){
    try{
      const result=AlgoHiveLinkedList.apply(state,operation,el('linkedListValue').value);
      if(operation==='append'||operation==='prepend')el('linkedListValue').value='';
      if(result.ok&&operation!=='find')history.push(result.message);
      render(result.message);
    }catch(error){render(error.message);}
  }
  el('linkedListAppend').addEventListener('click',()=>perform('append'));
  el('linkedListPrepend').addEventListener('click',()=>perform('prepend'));
  el('linkedListRemove').addEventListener('click',()=>perform('remove'));
  el('linkedListFind').addEventListener('click',()=>perform('find'));
  el('linkedListClear').addEventListener('click',()=>{
    state.items=[];state.last=null;history=[];render('Linked list cleared.');
  });
  el('linkedListCapacity').addEventListener('change',()=>{
    const capacity=Math.max(2,Math.min(12,Number(el('linkedListCapacity').value)||8));
    if(state.items.length>capacity){render('Capacity must be at least '+state.items.length+' for the current nodes.');return;}
    state.capacity=capacity;render('Capacity set to '+capacity+'.');
  });
  function show(){state=AlgoHiveLinkedList.create(Number(el('linkedListCapacity').value)||8);history=[];AlgoHiveStructureCodeUI.show('linkedList');render('Ready. Add a value to begin.');}
  return {show};
})();
