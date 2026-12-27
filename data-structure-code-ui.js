const AlgoHiveStructureCodeUI = (() => {
  const tabs=[['javascript','JavaScript'],['c','C'],['java','Java']];
  const panels=new Map();
  function make(tag,className,text){
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  }
  function mount(id,label){
    const container=document.getElementById(id),prefix=id.toLowerCase();
    if(!container)return;
    container.replaceChildren();
    const heading=make('h2','',label+' code');
    const tablist=make('div','code-tabs');tablist.setAttribute('role','tablist');tablist.setAttribute('aria-label',label+' code language');
    const views=new Map();
    tabs.forEach(([language,title],index)=>{
      const tab=make('button','',title);tab.type='button';tab.id=prefix+'-'+language+'-tab';
      tab.setAttribute('role','tab');tab.setAttribute('aria-selected',index===0?'true':'false');tab.setAttribute('aria-controls',prefix+'-'+language+'-panel');
      const view=make('div','');view.id=prefix+'-'+language+'-panel';view.setAttribute('role','tabpanel');view.setAttribute('aria-labelledby',tab.id);view.hidden=index!==0;
      const caption=make('p','code-caption',title+' reference implementation');
      const pre=make('pre','source-code');const code=make('code');pre.append(code);view.append(caption,pre);
      tab.addEventListener('click',()=>select(id,language));
      tablist.append(tab);views.set(language,{tab,view,code});
      container.append(view);
    });
    container.prepend(heading,tablist);
    panels.set(id,{container,views,kind:''});
  }
  function select(id,language){
    const panel=panels.get(id);if(!panel)return;
    panel.views.forEach((entry,key)=>{
      const active=key===language;entry.tab.setAttribute('aria-selected',String(active));entry.view.hidden=!active;
    });
  }
  function show(kind){
    const id=kind==='stack'||kind==='queue'?'structureCodePanel':kind==='linkedList'?'linkedListCodePanel':kind==='tree'?'treeCodePanel':kind==='trie'?'trieCodePanel':'hashTableCodePanel';
    const panel=panels.get(id);if(!panel)return;
    const examples=AlgoHiveStructureCode[kind];if(!examples)return;
    panel.views.forEach((entry,language)=>{entry.code.textContent=examples[language]||'Example unavailable.';});
    select(id,'javascript');
  }
  mount('structureCodePanel','Stack');
  mount('linkedListCodePanel','Linked list');
  mount('treeCodePanel','Binary search tree');
  mount('trieCodePanel','Trie');
  mount('hashTableCodePanel','Hash table');
  return {show};
})();
