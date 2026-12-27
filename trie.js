const AlgoHiveTrieUI = (() => {
  const el=id=>document.getElementById(id);
  let state=AlgoHiveTrie.create();
  function nodeView(node,char,prefix,depth=1){
    const branch=document.createElement('div');branch.className='trie-branch';
    const item=document.createElement('div');item.className='trie-node';
    item.setAttribute('role','treeitem');item.setAttribute('aria-level',String(depth));
    item.setAttribute('aria-label',char+(node.end?', end of word':''));item.textContent=char;
    if(node.end)item.classList.add('is-word-end');
    if(state.lastPath.includes(prefix))item.classList.add('is-visited');
    if(state.lastType==='find'&&state.lastValue===prefix&&node.end)item.classList.add('is-found');
    if(state.lastType==='prefix'&&state.lastValue===prefix)item.classList.add('is-prefix-match');
    branch.append(item);
    const letters=Object.keys(node.children).sort();
    if(letters.length){
      item.setAttribute('aria-expanded','true');
      const children=document.createElement('div');children.className='trie-children';
      letters.forEach(next=>children.append(nodeView(node.children[next],next,prefix+next,depth+1)));
      branch.append(children);
    }else item.setAttribute('aria-expanded','false');
    return branch;
  }
  function render(message){
    const visual=el('trieVisual');visual.replaceChildren();
    const root=document.createElement('span');root.className='trie-root';root.textContent='ROOT';visual.append(root);
    const letters=Object.keys(state.root.children).sort();
    if(!letters.length){const empty=document.createElement('p');empty.className='linked-list-empty';empty.textContent='The trie is empty. Add a word to create character paths.';visual.append(empty);}
    else{
      const children=document.createElement('div');children.className='trie-roots';
      letters.forEach(char=>children.append(nodeView(state.root.children[char],char,char)));
      visual.append(children);
    }
    visual.setAttribute('aria-label',state.words+' words in trie');
    el('trieCount').textContent=state.words+' / '+AlgoHiveTrie.limit+' words';
    el('trieStatus').textContent=message;
    el('trieInsert').disabled=state.words>=AlgoHiveTrie.limit;
    el('trieFind').disabled=state.words===0;el('triePrefix').disabled=state.words===0;
  }
  function perform(operation){
    try{
      const value=el('trieValue').value;
      let result;
      if(operation==='insert')result=AlgoHiveTrie.insert(state,value);
      else if(operation==='find')result=AlgoHiveTrie.find(state,value);
      else result=AlgoHiveTrie.prefix(state,value);
      if(operation==='insert')el('trieValue').value='';
      render(result.message);
    }catch(error){render(error.message);}
  }
  el('trieInsert').addEventListener('click',()=>perform('insert'));
  el('trieFind').addEventListener('click',()=>perform('find'));
  el('triePrefix').addEventListener('click',()=>perform('prefix'));
  el('trieClear').addEventListener('click',()=>{state=AlgoHiveTrie.create();render('Trie cleared.');});
  function show(){state=AlgoHiveTrie.create();AlgoHiveStructureCodeUI.show('trie');render('Ready. Add a word to begin.');}
  return {show};
})();
