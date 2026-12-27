const AlgoHiveStructureUI = (() => {
  const el=id=>document.getElementById(id);
  let state=AlgoHiveStructures.create('stack'),history=[];
  function setKind(kind){
    state=AlgoHiveStructures.create(kind,Number(el('structureCapacity').value)||8);
    AlgoHiveStructureCodeUI.show(kind);
    history=[];
    const stack=kind==='stack';
    el('structureTitle').textContent=stack?'Stack':'Queue';
    el('structureDisplayTitle').textContent=stack?'Stack':'Queue';
    el('structureSubtitle').textContent=stack?'Last in, first out':'First in, first out';
    el('structureDescription').textContent=stack
      ?'The last value added is the first value removed. Add values with Push and remove the top value with Pop.'
      :'The first value added is the first value removed. Add values at the rear with Enqueue and remove from the front with Dequeue.';
    el('structurePrimary').textContent=stack?'Push':'Enqueue';
    el('structureSecondary').textContent=stack?'Pop':'Dequeue';
    el('structureValue').placeholder=stack?'Value to push':'Value to enqueue';
    el('structureValue').setAttribute('aria-label',stack?'Value to push':'Value to enqueue');
    el('structureVisual').className=stack?'stack-visual':'queue-visual';
    render('Ready. Try an operation.');
  }
  function render(message){
    const visual=el('structureVisual'),stack=state.kind==='stack';
    visual.replaceChildren();
    if(stack){
      state.items.forEach((value,index)=>{
        const slot=document.createElement('div');slot.className='structure-slot'+(state.last&&index===state.items.length-1&&state.last.type==='push'?' latest':'');
        slot.setAttribute('role','listitem');slot.textContent=value;visual.append(slot);
      });
      if(state.items.length){
        const marker=document.createElement('div');marker.className='stack-top-marker';marker.textContent='TOP';visual.append(marker);
      }
      if(!state.items.length){const empty=document.createElement('p');empty.className='structure-empty';empty.textContent='Stack is empty';visual.append(empty);}
    }else{
      for(let i=0;i<state.capacity;i++){
        const slot=document.createElement('div');slot.className='queue-slot';
        if(i<state.items.length){slot.classList.add('filled');slot.textContent=state.items[i];slot.setAttribute('role','listitem');}
        else {slot.classList.add('empty-slot');slot.textContent='';}
        const label=document.createElement('span');label.className='queue-index';label.textContent=String(i);
        const wrapper=document.createElement('div');wrapper.className='queue-cell';wrapper.append(slot,label);visual.append(wrapper);
      }
      if(!state.items.length)visual.setAttribute('aria-label','Queue is empty');
      else visual.setAttribute('aria-label','Queue values from front to rear: '+state.items.join(', '));
    }
    el('structureCount').textContent=state.items.length+' / '+state.capacity;
    el('structureStatus').textContent=message;
    el('structureHint').textContent=stack
      ?'The top of the stack is shown above the most recently pushed value.'
      :'Items leave from the front and new items join at the rear.';
    const list=el('structureHistory');list.replaceChildren(...history.slice(-6).reverse().map(line=>{
      const item=document.createElement('li');item.textContent=line;return item;
    }));
    el('structurePrimary').disabled=state.items.length>=state.capacity;
    el('structureSecondary').disabled=state.items.length===0;
    el('structureCapacity').value=state.capacity;
  }
  function perform(operation){
    try{
      const result=AlgoHiveStructures.apply(state,operation,el('structureValue').value);
      history.push(result.message);
      if(operation==='push'||operation==='enqueue')el('structureValue').value='';
      render(result.message);
    }catch(error){render(error.message);}
  }
  el('structurePrimary').addEventListener('click',()=>perform(state.kind==='stack'?'push':'enqueue'));
  el('structureSecondary').addEventListener('click',()=>perform(state.kind==='stack'?'pop':'dequeue'));
  el('structureClear').addEventListener('click',()=>{
    state.items=[];state.last=null;history=[];render(state.kind==='stack'?'Stack cleared.':'Queue cleared.');
  });
  el('structureCapacity').addEventListener('change',()=>{
    const capacity=Math.max(2,Math.min(12,Number(el('structureCapacity').value)||8));
    el('structureCapacity').value=capacity;
    if(state.items.length>capacity){render('Capacity must be at least '+state.items.length+' for the current items.');return;}
    state.capacity=capacity;render('Capacity set to '+capacity+'.');
  });
  function show(kind){
    if(kind==='stack'||kind==='queue')setKind(kind);
  }
  return {show};
})();
