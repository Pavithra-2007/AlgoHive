const AlgoHiveJava = {
quick:`static void quickSort(int[] a, int low, int high) {
  if (low >= high) return;
  int pivot = a[low + (high-low)/2], i=low, j=high;
  while (i<=j) {
    while (a[i]<pivot) i++;
    while (a[j]>pivot) j--;
    if (i<=j) { int t=a[i]; a[i++]=a[j]; a[j--]=t; }
  }
  if (low<j) quickSort(a,low,j);
  if (i<high) quickSort(a,i,high);
}`,
merge:`static void mergeSort(int[] a, int[] temp, int low, int high) {
  if (low>=high) return;
  int mid=low+(high-low)/2;
  mergeSort(a,temp,low,mid);
  mergeSort(a,temp,mid+1,high);
  int i=low,j=mid+1,k=low;
  while (i<=mid && j<=high)
    temp[k++]=a[i]<=a[j]?a[i++]:a[j++];
  while (i<=mid) temp[k++]=a[i++];
  while (j<=high) temp[k++]=a[j++];
  for (i=low;i<=high;i++) a[i]=temp[i];
}`,
heap:`static void siftDown(int[] a, int root, int size) {
  while (2*root+1<size) {
    int child=2*root+1;
    if (child+1<size && a[child+1]>a[child]) child++;
    if (a[root]>=a[child]) return;
    int t=a[root]; a[root]=a[child]; a[child]=t;
    root=child;
  }
}
static void heapSort(int[] a) {
  for (int i=a.length/2-1;i>=0;i--) siftDown(a,i,a.length);
  for (int end=a.length-1;end>0;end--) {
    int t=a[0]; a[0]=a[end]; a[end]=t;
    siftDown(a,0,end);
  }
}`,
insertion:`static void insertionSort(int[] a) {
  for (int i=1;i<a.length;i++) {
    int value=a[i],j=i-1;
    while (j>=0 && a[j]>value) { a[j+1]=a[j]; j--; }
    a[j+1]=value;
  }
}`,
selection:`static void selectionSort(int[] a) {
  for (int i=0;i<a.length-1;i++) {
    int minimum=i;
    for (int j=i+1;j<a.length;j++)
      if (a[j]<a[minimum]) minimum=j;
    int t=a[i]; a[i]=a[minimum]; a[minimum]=t;
  }
}`,
bubble:`static void bubbleSort(int[] a) {
  for (int end=a.length-1;end>0;end--) {
    boolean changed=false;
    for (int i=0;i<end;i++)
      if (a[i]>a[i+1]) {
        int t=a[i]; a[i]=a[i+1]; a[i+1]=t; changed=true;
      }
    if (!changed) break;
  }
}`,
shell:`static void shellSort(int[] a) {
  for (int gap=a.length/2;gap>0;gap/=2)
    for (int i=gap;i<a.length;i++) {
      int value=a[i],j=i;
      while (j>=gap && a[j-gap]>value) {
        a[j]=a[j-gap]; j-=gap;
      }
      a[j]=value;
    }
}`,
cocktail:`static void cocktailSort(int[] a) {
  int start=0,end=a.length-1;
  boolean changed=true;
  while (changed && start<end) {
    changed=false;
    for (int i=start;i<end;i++)
      if (a[i]>a[i+1]) {
        int t=a[i]; a[i]=a[i+1]; a[i+1]=t; changed=true;
      }
    end--;
    for (int i=end;i>start;i--)
      if (a[i-1]>a[i]) {
        int t=a[i]; a[i]=a[i-1]; a[i-1]=t; changed=true;
      }
    start++;
  }
}`,
comb:`static void combSort(int[] a) {
  int gap=a.length;
  boolean changed=true;
  while (gap>1 || changed) {
    gap=Math.max(1,gap*10/13);
    changed=false;
    for (int i=0;i+gap<a.length;i++)
      if (a[i]>a[i+gap]) {
        int t=a[i]; a[i]=a[i+gap]; a[i+gap]=t; changed=true;
      }
  }
}`,
gnome:`static void gnomeSort(int[] a) {
  int i=1;
  while (i<a.length) {
    if (i==0 || a[i-1]<=a[i]) i++;
    else {
      int t=a[i]; a[i]=a[i-1]; a[i-1]=t;
      i--;
    }
  }
}`,
counting:`static int[] countingSort(int[] a) {
  if (a.length==0) return new int[0];
  int max=0;
  for (int value:a) max=Math.max(max,value);
  int[] count=new int[max+1], result=new int[a.length];
  for (int value:a) count[value]++;
  int k=0;
  for (int value=0;value<count.length;value++)
    while (count[value]-->0) result[k++]=value;
  return result;
}`,
radix:`static void radixSort(int[] a) {
  int max=0;
  for (int value:a) max=Math.max(max,value);
  for (int place=1;max/place>0;place*=10) {
    int[] count=new int[10], output=new int[a.length];
    for (int value:a) count[(value/place)%10]++;
    for (int i=1;i<10;i++) count[i]+=count[i-1];
    for (int i=a.length-1;i>=0;i--) {
      int digit=(a[i]/place)%10;
      output[--count[digit]]=a[i];
    }
    System.arraycopy(output,0,a,0,a.length);
  }
}`,
linear:`static int linearSearch(int[] a, int target) {
  for (int i=0;i<a.length;i++)
    if (a[i]==target) return i;
  return -1;
}`,
binary:`static int binarySearch(int[] a, int target) {
  int low=0,high=a.length-1;
  while (low<=high) {
    int mid=low+(high-low)/2;
    if (a[mid]==target) return mid;
    if (a[mid]<target) low=mid+1;
    else high=mid-1;
  }
  return -1;
}`,
jump:`static int jumpSearch(int[] a, int target) {
  int step=Math.max(1,(int)Math.sqrt(a.length)),start=0,end=step;
  while (start<a.length && a[Math.min(end,a.length)-1]<target) {
    start=end; end+=step;
  }
  for (int i=start;i<Math.min(end,a.length);i++) {
    if (a[i]==target) return i;
    if (a[i]>target) break;
  }
  return -1;
}`,
exponential:`static int exponentialSearch(int[] a, int target) {
  if (a.length==0) return -1;
  int bound=1;
  while (bound<a.length && a[bound]<target) bound*=2;
  int low=bound/2,high=Math.min(bound,a.length-1);
  while (low<=high) {
    int mid=low+(high-low)/2;
    if (a[mid]==target) return mid;
    if (a[mid]<target) low=mid+1;
    else high=mid-1;
  }
  return -1;
}`,
interpolation:`static int interpolationSearch(int[] a, int target) {
  int low=0,high=a.length-1;
  while (low<=high && target>=a[low] && target<=a[high]) {
    if (a[low]==a[high]) return a[low]==target?low:-1;
    int pos=low+(int)((long)(target-a[low])*(high-low)/(a[high]-a[low]));
    if (a[pos]==target) return pos;
    if (a[pos]<target) low=pos+1;
    else high=pos-1;
  }
  return -1;
}`
};
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveJava;
