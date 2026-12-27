const AlgoHiveC = {
quick:`void quickSort(int a[], int low, int high) {
  if (low >= high) return;
  int pivot = a[low + (high - low) / 2], i = low, j = high;
  while (i <= j) {
    while (a[i] < pivot) i++;
    while (a[j] > pivot) j--;
    if (i <= j) { int t=a[i]; a[i++]=a[j]; a[j--]=t; }
  }
  if (low < j) quickSort(a, low, j);
  if (i < high) quickSort(a, i, high);
}`,
merge:`void mergeSort(int a[], int temp[], int low, int high) {
  if (low >= high) return;
  int mid = low + (high - low) / 2;
  mergeSort(a, temp, low, mid);
  mergeSort(a, temp, mid + 1, high);
  int i=low, j=mid+1, k=low;
  while (i<=mid && j<=high)
    temp[k++] = a[i]<=a[j] ? a[i++] : a[j++];
  while (i<=mid) temp[k++]=a[i++];
  while (j<=high) temp[k++]=a[j++];
  for (i=low; i<=high; i++) a[i]=temp[i];
}`,
heap:`void siftDown(int a[], int root, int size) {
  while (2*root+1 < size) {
    int child=2*root+1;
    if (child+1<size && a[child+1]>a[child]) child++;
    if (a[root]>=a[child]) return;
    int t=a[root]; a[root]=a[child]; a[child]=t;
    root=child;
  }
}
void heapSort(int a[], int n) {
  for (int i=n/2-1; i>=0; i--) siftDown(a,i,n);
  for (int end=n-1; end>0; end--) {
    int t=a[0]; a[0]=a[end]; a[end]=t;
    siftDown(a,0,end);
  }
}`,
insertion:`void insertionSort(int a[], int n) {
  for (int i=1; i<n; i++) {
    int value=a[i], j=i-1;
    while (j>=0 && a[j]>value) { a[j+1]=a[j]; j--; }
    a[j+1]=value;
  }
}`,
selection:`void selectionSort(int a[], int n) {
  for (int i=0; i<n-1; i++) {
    int minimum=i;
    for (int j=i+1; j<n; j++)
      if (a[j]<a[minimum]) minimum=j;
    int t=a[i]; a[i]=a[minimum]; a[minimum]=t;
  }
}`,
bubble:`void bubbleSort(int a[], int n) {
  for (int end=n-1; end>0; end--) {
    int changed=0;
    for (int i=0; i<end; i++)
      if (a[i]>a[i+1]) {
        int t=a[i]; a[i]=a[i+1]; a[i+1]=t; changed=1;
      }
    if (!changed) break;
  }
}`,
shell:`void shellSort(int a[], int n) {
  for (int gap=n/2; gap>0; gap/=2)
    for (int i=gap; i<n; i++) {
      int value=a[i], j=i;
      while (j>=gap && a[j-gap]>value) {
        a[j]=a[j-gap]; j-=gap;
      }
      a[j]=value;
    }
}`,
cocktail:`void cocktailSort(int a[], int n) {
  int start=0, end=n-1, changed=1;
  while (changed && start<end) {
    changed=0;
    for (int i=start; i<end; i++)
      if (a[i]>a[i+1]) {
        int t=a[i]; a[i]=a[i+1]; a[i+1]=t; changed=1;
      }
    end--;
    for (int i=end; i>start; i--)
      if (a[i-1]>a[i]) {
        int t=a[i]; a[i]=a[i-1]; a[i-1]=t; changed=1;
      }
    start++;
  }
}`,
comb:`void combSort(int a[], int n) {
  int gap=n, changed=1;
  while (gap>1 || changed) {
    gap=(gap*10)/13;
    if (gap<1) gap=1;
    changed=0;
    for (int i=0; i+gap<n; i++)
      if (a[i]>a[i+gap]) {
        int t=a[i]; a[i]=a[i+gap]; a[i+gap]=t; changed=1;
      }
  }
}`,
gnome:`void gnomeSort(int a[], int n) {
  int i=1;
  while (i<n) {
    if (i==0 || a[i-1]<=a[i]) i++;
    else {
      int t=a[i]; a[i]=a[i-1]; a[i-1]=t;
      i--;
    }
  }
}`,
counting:`void countingSort(int a[], int n, int maxValue) {
  int count[101]={0};
  for (int i=0; i<n; i++) count[a[i]]++;
  int k=0;
  for (int value=0; value<=maxValue; value++)
    while (count[value]-- > 0) a[k++]=value;
}`,
radix:`void radixSort(int a[], int n) {
  int output[160], max=0;
  for (int i=0; i<n; i++) if (a[i]>max) max=a[i];
  for (int place=1; max/place>0; place*=10) {
    int count[10]={0};
    for (int i=0; i<n; i++) count[(a[i]/place)%10]++;
    for (int i=1; i<10; i++) count[i]+=count[i-1];
    for (int i=n-1; i>=0; i--) {
      int digit=(a[i]/place)%10;
      output[--count[digit]]=a[i];
    }
    for (int i=0; i<n; i++) a[i]=output[i];
  }
}`,
linear:`int linearSearch(const int a[], int n, int target) {
  for (int i=0; i<n; i++)
    if (a[i]==target) return i;
  return -1;
}`,
binary:`int binarySearch(const int a[], int n, int target) {
  int low=0, high=n-1;
  while (low<=high) {
    int mid=low+(high-low)/2;
    if (a[mid]==target) return mid;
    if (a[mid]<target) low=mid+1;
    else high=mid-1;
  }
  return -1;
}`,
jump:`int jumpSearch(const int a[], int n, int target) {
  int step=(int)sqrt(n), start=0;
  if (step<1) step=1;
  while (start<n && a[(start+step<n?start+step:n)-1]<target)
    start+=step;
  for (int i=start; i<n && i<start+step; i++) {
    if (a[i]==target) return i;
    if (a[i]>target) break;
  }
  return -1;
}`,
exponential:`int exponentialSearch(const int a[], int n, int target) {
  if (n==0) return -1;
  int bound=1;
  while (bound<n && a[bound]<target) bound*=2;
  int low=bound/2, high=(bound<n?bound:n-1);
  while (low<=high) {
    int mid=low+(high-low)/2;
    if (a[mid]==target) return mid;
    if (a[mid]<target) low=mid+1;
    else high=mid-1;
  }
  return -1;
}`,
interpolation:`int interpolationSearch(const int a[], int n, int target) {
  int low=0, high=n-1;
  while (low<=high && target>=a[low] && target<=a[high]) {
    if (a[low]==a[high]) return a[low]==target ? low : -1;
    int pos=low+(int)((double)(target-a[low])*(high-low)/(a[high]-a[low]));
    if (a[pos]==target) return pos;
    if (a[pos]<target) low=pos+1;
    else high=pos-1;
  }
  return -1;
}`
};
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveC;
