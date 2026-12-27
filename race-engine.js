const AlgoHiveRaceEngine = (() => {
  function create(algorithms,input){
    const lanes=algorithms.map(algorithm=>{
      const values=input.slice();
      return {algorithm,values,iterator:algorithm.run(values),steps:0,comparisons:0,writes:0,done:false,event:null};
    });
    return {lanes,rounds:0};
  }
  function step(race){
    if(race.lanes.every(lane=>lane.done))return;
    race.rounds++;
    for(const lane of race.lanes){
      if(lane.done)continue;
      const result=lane.iterator.next();
      if(result.done){lane.done=true;lane.event=null;continue;}
      lane.event=result.value;
      lane.steps++;
      if(lane.event.type==='compare')lane.comparisons++;
      if(lane.event.type==='write')lane.writes++;
    }
  }
  function result(race){
    if(!race.lanes.every(lane=>lane.done))return null;
    const minimum=Math.min(...race.lanes.map(lane=>lane.steps));
    return race.lanes.filter(lane=>lane.steps===minimum).map(lane=>lane.algorithm.id);
  }
  return {create,step,result};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveRaceEngine;
