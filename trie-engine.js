const AlgoHiveTrie = (() => {
  const limit=20;
  const makeNode=()=>({children:Object.create(null),end:false});
  function create(){return {root:makeNode(),words:0,lastPath:[],lastType:null,lastValue:''};}
  function normalize(value){
    const word=String(value??'').trim().toLowerCase();
    if(!word)throw Error('Enter a word or prefix first.');
    if(!/^[a-z]+$/.test(word))throw Error('Use letters a to z only.');
    if(word.length>12)throw Error('Use 12 letters or fewer.');
    return word;
  }
  function insert(state,value){
    const word=normalize(value);
    if(state.root.end||state.words>=limit)throw Error('The trie is full. Clear it before adding more words.');
    let node=state.root;const path=[];
    for(const char of word){
      if(!node.children[char])node.children[char]=makeNode();
      node=node.children[char];path.push(path.length?path[path.length-1]+char:char);
    }
    if(node.end)throw Error('“'+word+'” is already in the trie.');
    node.end=true;state.words++;state.lastPath=path;state.lastType='insert';state.lastValue=word;
    return {message:'Added “'+word+'”. Shared starting letters use the same nodes.'};
  }
  function walk(state,value){
    const word=normalize(value);let node=state.root;const path=[];
    for(const char of word){
      node=node.children[char];
      if(!node)return {word,path,exists:false,end:false};
      path.push(path.length?path[path.length-1]+char:char);
    }
    return {word,path,exists:true,end:node.end};
  }
  function find(state,value){
    const result=walk(state,value);state.lastPath=result.path;state.lastType='find';state.lastValue=result.word;
    const found=result.exists&&result.end;
    return {found,path:result.path,message:found?'Found the word “'+result.word+'”.':'“'+result.word+'” is not a stored word.'};
  }
  function prefix(state,value){
    const result=walk(state,value);state.lastPath=result.path;state.lastType='prefix';state.lastValue=result.word;
    return {found:result.exists,path:result.path,message:result.exists?'Prefix “'+result.word+'” exists in the trie.':'No word starts with “'+result.word+'”.'};
  }
  return {create,insert,find,prefix,limit};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveTrie;
