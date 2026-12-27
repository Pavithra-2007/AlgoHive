const AlgoHiveTreeUI = (() => {
  const el=id=>document.getElementById(id);
  let state=AlgoHiveTree.create();
  function nodeView(node,depth=1){
    const branch=document.createElement('div');branch.className='tree-branch';
    const item=document.createElement('div');item.className='tree-node';
    item.setAttribute('role','treeitem');item.setAttribute('aria-level',String(depth));item.textContent=String(node.value);
    if(state.lastPath.includes(node.value))item.classList.add('is-visited');
    if(state.lastType==='search'&&state.lastValue===node.value)item.classList.add('is-found');
    if(state.lastType==='insert'&&state.lastValue===node.value)item.classList.add('is-inserted');
    branch.append(item);
    if(node.left||node.right){
      item.setAttribute('aria-expanded','true');
      const children=document.createElement('div');children.className='tree-children';
      const left=document.createElement('div');left.className='tree-child tree-left';
      if(node.left)left.append(nodeView(node.left,depth+1));else{const empty=document.createElement('span');empty.className='tree-null';empty.setAttribute('aria-hidden','true');left.append(empty);}
      const right=document.createElement('div');right.className='tree-child tree-right';
      if(node.right)right.append(nodeView(node.right,depth+1));else{const empty=document.createElement('span');empty.className='tree-null';empty.setAttribute('aria-hidden','true');right.append(empty);}
      children.append(left,right);branch.append(children);
    }else item.setAttribute('aria-expanded','false');
    return branch;
  }
  function render(message){
    const visual=el('treeVisual');visual.replaceChildren();
    if(state.root){const canvas=document.createElement('div');canvas.className='tree-canvas';canvas.append(nodeView(state.root));visual.append(canvas);}
    else{const empty=document.createElement('p');empty.className='linked-list-empty';empty.textContent='The tree is empty. Insert a number to create the root.';visual.append(empty);}
    visual.setAttribute('aria-label',state.root?'Binary search tree with '+state.count+' nodes':'Empty binary search tree');
    el('treeCount').textContent=state.count+' / '+AlgoHiveTree.limit+' nodes';
    el('treeStatus').textContent=message;
    el('treeInsert').disabled=state.count>=AlgoHiveTree.limit;
    el('treeFind').disabled=state.count===0;
    ['treeInorder','treePreorder','treePostorder'].forEach(id=>{el(id).disabled=state.count===0;});
  }
  function readValue(){
    const raw=el('treeValue').value.trim();
    if(!raw)throw Error('Enter a number first.');
    const value=Number(raw);
    if(!Number.isFinite(value)||!Number.isInteger(value))throw Error('Enter a whole number.');
    return value;
  }
  el('treeInsert').addEventListener('click',()=>{
    try{const result=AlgoHiveTree.insert(state,readValue());render(result.message);el('treeValue').value='';}
    catch(error){render(error.message);}
  });
  el('treeFind').addEventListener('click',()=>{
    try{const result=AlgoHiveTree.search(state,readValue());render(result.message);}
    catch(error){render(error.message);}
  });
  [['treeInorder','inorder'],['treePreorder','preorder'],['treePostorder','postorder']].forEach(([id,order])=>el(id).addEventListener('click',()=>{
    const values=AlgoHiveTree.traverse(state,order);render(order[0].toUpperCase()+order.slice(1)+' traversal: '+values.join(' → ')+'.');
  }));
  el('treeClear').addEventListener('click',()=>{state=AlgoHiveTree.create();render('Tree cleared.');});
  function show(){state=AlgoHiveTree.create();AlgoHiveStructureCodeUI.show('tree');render('Ready. Insert a number to begin.');}
  return {show};
})();
