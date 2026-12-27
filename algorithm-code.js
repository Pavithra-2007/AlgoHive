const AlgoHiveCode = {
quick:`function quickSort(values) {
  if (values.length < 2) return values;

  const pivot = values[Math.floor(values.length / 2)];
  const lower = [];
  const equal = [];
  const higher = [];

  for (const value of values) {
    if (value < pivot) lower.push(value);
    else if (value > pivot) higher.push(value);
    else equal.push(value);
  }

  return [...quickSort(lower), ...equal, ...quickSort(higher)];
}`,
merge:`function mergeSort(values) {
  if (values.length < 2) return values;

  const middle = Math.floor(values.length / 2);
  const left = mergeSort(values.slice(0, middle));
  const right = mergeSort(values.slice(middle));
  const merged = [];
  let i = 0, j = 0;

  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) merged.push(left[i++]);
    else merged.push(right[j++]);
  }

  return merged.concat(left.slice(i), right.slice(j));
}`,
heap:`function heapSort(values) {
  const a = values.slice();
  const siftDown = (root, size) => {
    while (2 * root + 1 < size) {
      let child = 2 * root + 1;
      if (child + 1 < size && a[child + 1] > a[child]) child++;
      if (a[root] >= a[child]) return;
      [a[root], a[child]] = [a[child], a[root]];
      root = child;
    }
  };

  for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--)
    siftDown(i, a.length);
  for (let end = a.length - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    siftDown(0, end);
  }
  return a;
}`,
insertion:`function insertionSort(values) {
  const a = values.slice();
  for (let i = 1; i < a.length; i++) {
    const value = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > value) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = value;
  }
  return a;
}`,
selection:`function selectionSort(values) {
  const a = values.slice();
  for (let i = 0; i < a.length - 1; i++) {
    let minimum = i;
    for (let j = i + 1; j < a.length; j++)
      if (a[j] < a[minimum]) minimum = j;
    [a[i], a[minimum]] = [a[minimum], a[i]];
  }
  return a;
}`,
bubble:`function bubbleSort(values) {
  const a = values.slice();
  for (let end = a.length - 1; end > 0; end--) {
    let changed = false;
    for (let i = 0; i < end; i++) {
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        changed = true;
      }
    }
    if (!changed) break;
  }
  return a;
}`,
shell:`function shellSort(values) {
  const a = values.slice();
  for (let gap = Math.floor(a.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let i = gap; i < a.length; i++) {
      const value = a[i];
      let j = i;
      while (j >= gap && a[j - gap] > value) {
        a[j] = a[j - gap];
        j -= gap;
      }
      a[j] = value;
    }
  }
  return a;
}`,
cocktail:`function cocktailSort(values) {
  const a = values.slice();
  let start = 0, end = a.length - 1, changed = true;
  while (changed && start < end) {
    changed = false;
    for (let i = start; i < end; i++)
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        changed = true;
      }
    end--;
    for (let i = end; i > start; i--)
      if (a[i - 1] > a[i]) {
        [a[i - 1], a[i]] = [a[i], a[i - 1]];
        changed = true;
      }
    start++;
  }
  return a;
}`,
comb:`function combSort(values) {
  const a = values.slice();
  let gap = a.length, changed = true;
  while (gap > 1 || changed) {
    gap = Math.max(1, Math.floor(gap / 1.3));
    changed = false;
    for (let i = 0; i + gap < a.length; i++) {
      if (a[i] > a[i + gap]) {
        [a[i], a[i + gap]] = [a[i + gap], a[i]];
        changed = true;
      }
    }
  }
  return a;
}`,
gnome:`function gnomeSort(values) {
  const a = values.slice();
  let i = 1;
  while (i < a.length) {
    if (i === 0 || a[i - 1] <= a[i]) i++;
    else {
      [a[i - 1], a[i]] = [a[i], a[i - 1]];
      i--;
    }
  }
  return a;
}`,
counting:`function countingSort(values) {
  if (!values.length) return [];
  const counts = Array(Math.max(...values) + 1).fill(0);
  for (const value of values) counts[value]++;
  const sorted = [];
  for (let value = 0; value < counts.length; value++)
    while (counts[value]-- > 0) sorted.push(value);
  return sorted;
}`,
radix:`function radixSort(values) {
  let a = values.slice();
  const maximum = Math.max(0, ...a);
  for (let place = 1; Math.floor(maximum / place) > 0; place *= 10) {
    const buckets = Array.from({ length: 10 }, () => []);
    for (const value of a)
      buckets[Math.floor(value / place) % 10].push(value);
    a = buckets.flat();
  }
  return a;
}`,
linear:`function linearSearch(values, target) {
  for (let i = 0; i < values.length; i++)
    if (values[i] === target) return i;
  return -1;
}`,
binary:`function binarySearch(values, target) {
  let low = 0, high = values.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (values[middle] === target) return middle;
    if (values[middle] < target) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}`,
jump:`function jumpSearch(values, target) {
  const step = Math.max(1, Math.floor(Math.sqrt(values.length)));
  let start = 0, end = step;
  while (start < values.length && values[Math.min(end, values.length) - 1] < target) {
    start = end;
    end += step;
  }
  for (let i = start; i < Math.min(end, values.length); i++) {
    if (values[i] === target) return i;
    if (values[i] > target) break;
  }
  return -1;
}`,
exponential:`function exponentialSearch(values, target) {
  if (!values.length) return -1;
  if (values[0] === target) return 0;
  let bound = 1;
  while (bound < values.length && values[bound] < target) bound *= 2;

  let low = Math.floor(bound / 2);
  let high = Math.min(bound, values.length - 1);
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (values[middle] === target) return middle;
    if (values[middle] < target) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}`,
interpolation:`function interpolationSearch(values, target) {
  let low = 0, high = values.length - 1;
  while (low <= high && target >= values[low] && target <= values[high]) {
    if (values[low] === values[high])
      return values[low] === target ? low : -1;

    const position = low + Math.floor(
      (target - values[low]) * (high - low) / (values[high] - values[low])
    );
    if (values[position] === target) return position;
    if (values[position] < target) low = position + 1;
    else high = position - 1;
  }
  return -1;
}`
};
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveCode;
