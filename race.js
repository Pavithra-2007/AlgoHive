const AlgoHiveRace = (() => {
  const el=id=>document.getElementById(id);
  let input=[],race=null,playing=false,frame=0,last=0;
  const selected=['quick','bubble'];
  const size=el('raceSize'),speed=el('raceSpeed');
  const complete=()=>race&&race.lanes.every(lane=>lane.done);

  function pause(){
    playing=false;cancelAnimationFrame(frame);last=0;
    if(race)render();
  }
  function makeInput(){
    const n=Number(size.value);
    const a=Array.from({length:n},(_,i)=>Math.round(5+95*(i+1)/n));
    for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  }
  function reset(){
    playing=false;cancelAnimationFrame(frame);last=0;
    race=AlgoHiveRaceEngine.create(selected.map(id=>AlgoHive.find(a=>a.id===id)),input);
    for(let i=0;i<2;i++){
      el('raceArray'+i).replaceChildren(...input.map((_,position)=>{
        const tile=document.createElement('div');tile.className='race-tile';tile.setAttribute('role','listitem');
        const value=document.createElement('strong');value.className='race-tile-value';
        const index=document.createElement('span');index.className='race-tile-index';index.textContent=position+1;
        tile.append(value,index);return tile;
      }));
    }
    render();
  }
  function fresh(){input=makeInput();reset();}
  function describe(lane){
    if(lane.done)return 'Array sorted.';
    const e=lane.event;
    if(!e)return 'Ready to start.';
    if(e.type==='split')return 'Split positions '+(e.merge.lo+1)+'–'+e.merge.hi+' into two halves.';
    if(e.type==='merge')return 'Merge the two sorted halves.';
    if(e.type==='write')return 'Write '+e.value+' to position '+(e.indices[0]+1)+'.';
    if(e.type==='read')return 'Read position '+(e.indices[0]+1)+'.';
    if(e.operands)return 'Compare '+e.operands[0]+' and '+e.operands[1]+'.';
    return 'Compare positions '+e.indices.map(n=>n+1).join(' and ')+'.';
  }
  function renderBuffers(i,lane){
    const container=el('raceBuffers'+i),m=lane.event?.merge;
    container.hidden=!m||!m.left;
    if(container.hidden){container.replaceChildren();return;}
    const rows=[['Left',m.left],['Right',m.right],['Output',m.output]];
    container.replaceChildren(...rows.map(([label,values])=>{
      const row=document.createElement('div');row.className='race-buffer-row';
      const name=document.createElement('span');name.textContent=label;
      const items=document.createElement('div');items.className='race-buffer-values';
      if(!values.length){const empty=document.createElement('small');empty.textContent='Empty';items.append(empty);}
      for(const value of values){const chip=document.createElement('span');chip.textContent=value;items.append(chip);}
      row.append(name,items);return row;
    }));
  }
  function render(){
    if(!race)return;
    race.lanes.forEach((lane,i)=>{
      el('raceName'+i).textContent=lane.algorithm.name;
      el('raceCompare'+i).textContent=lane.comparisons.toLocaleString();
      el('raceWrite'+i).textContent=lane.writes.toLocaleString();
      el('raceSteps'+i).textContent=lane.steps.toLocaleString();
      el('raceLaneStatus'+i).textContent=lane.done?'Complete':playing?'Running':lane.steps?'Paused':'Ready';
      const chart=el('raceArray'+i),nodes=chart.children;
      let firstActive=null;
      for(let j=0;j<lane.values.length;j++){
        const tile=nodes[j],active=lane.event?.indices.includes(j);
        tile.firstElementChild.textContent=lane.values[j];
        tile.className='race-tile'+(lane.done?' done':active?(lane.event.type==='write'?' write':' active'):'');
        if(active&&!firstActive)firstActive=tile;
      }
      if(firstActive&&chart.scrollHeight>chart.clientHeight){
        const top=firstActive.offsetTop;
        if(top<chart.scrollTop||top+firstActive.offsetHeight>chart.scrollTop+chart.clientHeight){
          chart.scrollTop=Math.max(0,top-chart.clientHeight/2);
        }
      }
      el('raceOperation'+i).textContent=describe(lane);
      renderBuffers(i,lane);
    });
    const winners=AlgoHiveRaceEngine.result(race);
    if(winners){
      const names=race.lanes.filter(l=>winners.includes(l.algorithm.id)).map(l=>l.algorithm.name);
      el('raceStatus').textContent=winners.length>1?'Tie — both lanes used the same number of steps.':names[0]+' used fewer steps.';
    }else{
      el('raceStatus').textContent=race.rounds?'Round '+race.rounds.toLocaleString()+(playing?' · Running':' · Paused'):'Ready to race';
    }
    el('raceStart').disabled=playing;
    el('raceStart').textContent=complete()?'Replay':'Start';
    el('racePause').disabled=!playing;
    el('raceStep').disabled=playing||complete();
    document.querySelectorAll('[data-race-lane]').forEach(button=>{
      button.setAttribute('aria-pressed',String(selected[Number(button.dataset.raceLane)]===button.dataset.algorithm));
    });
  }
  function advance(){
    if(!race||complete())return;
    AlgoHiveRaceEngine.step(race);
    if(complete())playing=false;
    render();
  }
  function tick(t){
    if(!playing)return;
    if(!last)last=t;
    if(t-last>=1200-Number(speed.value)*11){last=t;advance();}
    if(playing)frame=requestAnimationFrame(tick);
  }
  for(let i=0;i<2;i++){
    const list=el('raceChoices'+i);
    for(const algorithm of AlgoHive){
      const button=document.createElement('button');
      button.type='button';button.textContent=algorithm.name;
      button.dataset.raceLane=String(i);button.dataset.algorithm=algorithm.id;
      button.addEventListener('click',()=>{
        if(selected[i]===algorithm.id)return;
        selected[i]=algorithm.id;reset();
      });
      list.append(button);
    }
  }
  el('raceStart').addEventListener('click',()=>{
    if(complete())reset();
    if(playing||!race)return;
    playing=true;last=0;render();frame=requestAnimationFrame(tick);
  });
  el('racePause').addEventListener('click',pause);
  el('raceStep').addEventListener('click',advance);
  el('raceReset').addEventListener('click',reset);
  el('raceNew').addEventListener('click',fresh);
  size.addEventListener('input',()=>{el('raceSizeValue').textContent=size.value;fresh();});
  speed.addEventListener('input',()=>{el('raceSpeedValue').textContent=speed.value+'%';});
  function show(){if(!race)fresh();else render();}
  function hide(){if(playing)pause();}
  return {show,hide};
})();
