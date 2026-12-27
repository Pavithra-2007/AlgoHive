const AlgoHiveQuiz = (() => {
  const el=id=>document.getElementById(id);
  const algorithms=[...AlgoHive,...AlgoHiveSearch];
  let selected='bubble',values=[],generator=null,current=null,answered=false,asked=0,correct=0,questionNo=0;
  const randomPair=n=>{
    let a=Math.floor(Math.random()*n),b=Math.floor(Math.random()*n);
    if(a===b)b=(b+1)%n;
    return [a,b].sort((x,y)=>x-y);
  };
  function makeValues(){
    const a=Array.from({length:10},(_,i)=>Math.round(5+95*(i+1)/10));
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    if(algorithms.find(x=>x.id===selected)?.sorted)a.sort((x,y)=>x-y);
    return a;
  }
  function getComparison(){
    for(let guard=0;guard<10000;guard++){
      const result=generator.next();
      if(result.done)return null;
      if(result.value.type==='compare')return result.value;
    }
    return null;
  }
  function updateArray(event){
    el('quizArray').replaceChildren(...values.map((value,index)=>{
      const tile=document.createElement('div');
      tile.className='quiz-tile'+(event?.indices.includes(index)?' active':'');
      tile.setAttribute('role','listitem');
      const number=document.createElement('strong');number.textContent=value;
      const position=document.createElement('span');position.textContent='Position '+(index+1);
      tile.append(number,position);return tile;
    }));
  }
  function nextQuestion(){
    if(!generator)return;
    current=getComparison();answered=false;
    el('quizFeedback').textContent='';
    el('quizNext').disabled=true;
    el('quizReveal').disabled=false;
    el('quizAnswers').replaceChildren();
    if(!current){
      el('quizPrompt').textContent='That run is complete. Start a new challenge to try another array.';
      updateArray(null);el('quizNext').disabled=true;el('quizReveal').disabled=true;return;
    }
    updateArray(current);
    const [a,b]=current.indices;
    const searching=algorithms.find(x=>x.id===selected).kind==='search';
    el('quizPrompt').textContent=searching
      ?'Which position will '+algorithms.find(x=>x.id===selected).name+' check next for target '+el('quizTarget').value+'?'
      :'Which two positions will '+algorithms.find(x=>x.id===selected).name+' compare next?';
    const options=[searching?[a]:[a,b]];
    while(options.length<4){
      const pair=searching?[Math.floor(Math.random()*values.length)]:randomPair(values.length);
      if(!options.some(p=>p.length===pair.length&&p.every((v,i)=>v===pair[i])))options.push(pair);
    }
    for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}
    options.forEach(pair=>{
      const button=document.createElement('button');
      button.type='button';button.className='quiz-answer';
      button.textContent=searching?'Position '+(pair[0]+1):'Positions '+(pair[0]+1)+' and '+(pair[1]+1);
      button.addEventListener('click',()=>answer(pair,button));
      el('quizAnswers').append(button);
    });
    questionNo++;el('quizProgress').textContent='Question '+questionNo;
    el('quizScore').textContent='Score '+correct+' / '+asked;
  }
  function answer(pair,button){
    if(answered)return;
    answered=true;
    const right=current.indices.length===pair.length&&current.indices.every((index,i)=>index===pair[i]);
    asked++;
    if(right)correct++;
    for(const option of el('quizAnswers').children){
      option.disabled=true;
      const optionPair=option.textContent.match(/\d+/g).map(n=>Number(n)-1);
      const isCorrect=optionPair.length===current.indices.length&&
        optionPair.every((index,i)=>index===current.indices[i]);
      if(isCorrect)option.classList.add('correct');
      else if(option===button&&!right)option.classList.add('incorrect');
    }
    if(current.indices.length===1){
      const value=current.value??values[current.indices[0]];
      el('quizFeedback').textContent=right
        ?'Correct. Position '+(current.indices[0]+1)+' contains '+value+', checked against target '+current.target+'.'
        :'Not quite. The next position is '+(current.indices[0]+1)+', containing '+value+'.';
    }else{
      const first=current.operands?.[0]??values[current.indices[0]];
      const second=current.operands?.[1]??values[current.indices[1]];
      el('quizFeedback').textContent=right
        ?'Correct. '+first+' and '+second+' are the next values compared.'
        :'Not quite. The algorithm compares '+first+' and '+second+
          ' at positions '+(current.indices[0]+1)+' and '+(current.indices[1]+1)+'.';
    }
    el('quizNext').disabled=false;el('quizReveal').disabled=true;
    el('quizScore').textContent='Score '+correct+' / '+asked;
  }
  function reveal(){
    if(answered||!current)return;
    const button=Array.from(el('quizAnswers').children).find(option=>{
      const pair=option.textContent.match(/\d+/g).map(n=>Number(n)-1);
      return pair.length===current.indices.length&&pair.every((index,i)=>index===current.indices[i]);
    });
    answer(current.indices,button);
  }
  function begin(){
    asked=0;correct=0;questionNo=0;
    values=makeValues();
    const item=algorithms.find(x=>x.id===selected);
    const target=Number(el('quizTarget').value);
    generator=item.kind==='search'?item.run(values,target):item.run(values);
    el('quizTargetControl').hidden=item.kind!=='search';
    el('quizProgress').textContent='Question 0';
    nextQuestion();
  }
  for(const item of algorithms){
    const button=document.createElement('button');
    button.type='button';button.textContent=item.name;button.setAttribute('aria-pressed',String(item.id===selected));
    button.addEventListener('click',()=>{
      if(selected===item.id)return;
      selected=item.id;
      for(const choice of el('quizChoices').children)choice.setAttribute('aria-pressed',String(choice===button));
      begin();
    });
    el('quizChoices').append(button);
  }
  el('quizNext').addEventListener('click',nextQuestion);
  el('quizReveal').addEventListener('click',reveal);
  el('newQuiz').addEventListener('click',begin);
  el('quizTarget').addEventListener('change',begin);
  function show(){begin();}
  return {show};
})();
