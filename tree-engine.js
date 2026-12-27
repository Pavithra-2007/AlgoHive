const AlgoHiveTree = (() => {
  const limit=15;
  function create(){return {root:null,count:0,lastPath:[],lastValue:null,lastType:null};}
  function insert(state,value){
    if(!Number.isInteger(value))throw Error('Enter a whole number.');
    if(state.count>=limit)throw Error('The tree is full. Clear it before adding more than '+limit+' nodes.');
    const path=[];
    if(!state.root)state.root={value,left:null,right:null};
    else{
      let node=state.root;
      while(node){
        path.push(node.value);
        if(value===node.value)throw Error(value+' is already in the tree.');
        const side=value<node.value?'left':'right';
        if(!node[side]){node[side]={value,left:null,right:null};break;}
        node=node[side];
      }
    }
    state.count++;
    state.lastPath=[...path,value];state.lastValue=value;state.lastType='insert';
    return {message:'Inserted '+value+'. Smaller values branch left; larger values branch right.'};
  }
  function search(state,value){
    if(!Number.isInteger(value))throw Error('Enter a whole number.');
    const path=[];let node=state.root;
    while(node){
      path.push(node.value);
      if(value===node.value){state.lastPath=path;state.lastValue=value;state.lastType='search';return {found:true,path,message:'Found '+value+' after checking '+path.join(' → ')+'.'};}
      node=value<node.value?node.left:node.right;
    }
    state.lastPath=path;state.lastValue=null;state.lastType='search';
    return {found:false,path,message:'Could not find '+value+'. Checked '+(path.join(' → ')||'an empty tree')+'.'};
  }
  function traverse(state,order){
    const values=[];
    function walk(node){
      if(!node)return;
      if(order==='preorder')values.push(node.value);
      walk(node.left);
      if(order==='inorder')values.push(node.value);
      walk(node.right);
      if(order==='postorder')values.push(node.value);
    }
    walk(state.root);state.lastPath=[];state.lastValue=null;state.lastType=null;
    return values;
  }
  return {create,insert,search,traverse,limit};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveTree;
