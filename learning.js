const AlgoHiveLearning = (() => {
  // Lines describe the operations shown by the visualizer.
  const guides={
    quick:[['push the full range onto a stack','while the stack is not empty:','  pop a range; choose its middle pivot','  move the pivot to the end','  compare each value with the pivot','  move smaller values before the pivot','  place the pivot; push both remaining ranges'],{compare:4,write:5}],
    merge:[['mergeSort(range):','  if length <= 1: return','  split range into left and right','  sort each half recursively','  prepare the two sorted halves','  compare the next values','  write the smaller value to output','  copy any remaining values'],{split:2,merge:4,compare:5,write:6}],
    heap:[['build a max heap','for each remaining end position:','  swap the root with the end','  restore the heap:','    compare a child with the largest','    swap with the larger child if needed'],{compare:4,write:5}],
    insertion:[['for each value after the first:','  save the value','  compare it with the sorted prefix','  shift larger values right','  insert the saved value'],{compare:2,write:3}],
    selection:[['for each position in the array:','  find the minimum in the remaining range','  compare each candidate with the minimum','  swap the minimum into position'],{compare:2,write:3}],
    bubble:[['repeat for each unsorted end:','  scan adjacent pairs','  compare neighboring values','  swap if the left value is larger','  stop if no swaps occurred'],{compare:2,write:3}],
    shell:[['for each decreasing gap:','  take the next value','  compare with the value one gap back','  shift larger values forward','  insert the saved value'],{compare:2,write:3}],
    cocktail:[['while the range needs sorting:','  scan from left to right','  compare adjacent values','  swap an out-of-order pair','  scan back from right to left','  compare and swap adjacent values'],{compare:2,write:3}],
    comb:[['start with a gap equal to array length','shrink the gap','compare values separated by the gap','swap out-of-order values','repeat until gap is 1 and no swaps occur'],{compare:2,write:3}],
    gnome:[['start at the second position','compare the current value with its neighbor','if ordered, move forward','otherwise swap the neighbors','  move one position back'],{compare:1,write:3}],
    counting:[['create a count for each possible value','read each value','increment its count','visit values in ascending order','write each value as many times as counted'],{read:1,write:4}],
    radix:[['for each decimal digit, lowest first:','  read each value','  place it in its digit bucket','  visit buckets in digit order','  write values back to the array'],{read:1,write:4}],
    linear:[['for each position from left to right:','  compare the value with the target','  if equal, return its position','return not found'],{compare:1,found:2,miss:3}],
    binary:[['set low and high to the array bounds','while low <= high:','  find the middle position','  compare the middle value with target','  if equal, return middle','  discard the half without the target','return not found'],{compare:3,found:4,miss:6}],
    jump:[['choose a block size of sqrt(length)','compare the last value of each block','jump forward until the target may be in the block','scan that block from the start','compare each value with the target','return the matching position or not found'],{compare:1,found:5,miss:5}],
    exponential:[['compare the first value with the target','double the bound while values are smaller','compare values at each bound','binary search inside the bracket','compare the middle value with target','return its position or not found'],{compare:2,found:5,miss:5}],
    interpolation:[['set low and high to the array bounds','while target is within the endpoint values:','  estimate the target position','  compare the value at that position','  if equal, return the position','  narrow the range and repeat','return not found'],{compare:3,found:4,miss:6}]
  };
  function parseArray(text,max=160){
    const parts=text.trim().split(/[\s,]+/).filter(Boolean);
    if(parts.length<2||parts.length>max)throw Error('Enter between 2 and '+max+' numbers.');
    if(parts.some(p=>!/^\d+$/.test(p)||Number(p)>100))throw Error('Use whole numbers from 0 to 100, separated by commas or spaces.');
    return parts.map(Number);
  }
  return {guides,parseArray};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveLearning;
