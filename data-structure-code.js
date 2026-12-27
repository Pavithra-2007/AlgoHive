const AlgoHiveStructureCode = {
  stack: {
    javascript: `class Stack {
  constructor() { this.items = []; }
  push(value) { this.items.push(value); }
  pop() { return this.items.pop(); }
  peek() { return this.items[this.items.length - 1]; }
}

const stack = new Stack();
stack.push(10);
stack.push(20);
console.log(stack.pop()); // 20`,
    c: `#include <stdbool.h>
#define MAX 100

typedef struct {
    int items[MAX];
    int top;
} Stack;

void init(Stack *s) { s->top = -1; }
bool push(Stack *s, int value) {
    if (s->top == MAX - 1) return false;
    s->items[++s->top] = value;
    return true;
}
bool pop(Stack *s, int *value) {
    if (s->top == -1) return false;
    *value = s->items[s->top--];
    return true;
}`,
    java: `import java.util.ArrayDeque;

class StackExample {
    public static void main(String[] args) {
        ArrayDeque<Integer> stack = new ArrayDeque<>();
        stack.push(10);
        stack.push(20);
        int top = stack.pop();
        System.out.println(top); // 20
    }
}`
  },
  queue: {
    javascript: `class Queue {
  constructor() { this.items = []; }
  enqueue(value) { this.items.push(value); }
  dequeue() { return this.items.shift(); }
  front() { return this.items[0]; }
}

const queue = new Queue();
queue.enqueue("A");
queue.enqueue("B");
console.log(queue.dequeue()); // A`,
    c: `#include <stdbool.h>
#define MAX 100

typedef struct {
    int items[MAX];
    int front;
    int size;
} Queue;

void init(Queue *q) { q->front = 0; q->size = 0; }
bool enqueue(Queue *q, int value) {
    if (q->size == MAX) return false;
    int rear = (q->front + q->size) % MAX;
    q->items[rear] = value;
    q->size++;
    return true;
}
bool dequeue(Queue *q, int *value) {
    if (q->size == 0) return false;
    *value = q->items[q->front];
    q->front = (q->front + 1) % MAX;
    q->size--;
    return true;
}`,
    java: `import java.util.ArrayDeque;
import java.util.Queue;

class QueueExample {
    public static void main(String[] args) {
        Queue<String> queue = new ArrayDeque<>();
        queue.add("A");
        queue.add("B");
        String first = queue.remove();
        System.out.println(first); // A
    }
}`
  },
  linkedList: {
    javascript: `class Node {
  constructor(data) { this.data = data; this.next = null; }
}
class LinkedList {
  constructor() { this.head = null; }
  prepend(data) {
    const node = new Node(data);
    node.next = this.head;
    this.head = node;
  }
  append(data) {
    const node = new Node(data);
    if (!this.head) { this.head = node; return; }
    let current = this.head;
    while (current.next) current = current.next;
    current.next = node;
  }
  find(data) {
    for (let n = this.head; n; n = n.next)
      if (n.data === data) return n;
    return null;
  }
}`,
    c: `#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node *next;
} Node;

Node *prepend(Node *head, int value) {
    Node *node = malloc(sizeof(Node));
    node->data = value;
    node->next = head;
    return node;
}
Node *append(Node *head, int value) {
    Node *node = malloc(sizeof(Node));
    node->data = value;
    node->next = NULL;
    if (!head) return node;
    Node *current = head;
    while (current->next) current = current->next;
    current->next = node;
    return head;
}
Node *find(Node *head, int value) {
    while (head && head->data != value) head = head->next;
    return head;
}`,
    java: `class Node {
    int data;
    Node next;
    Node(int data) { this.data = data; }
}

class LinkedListExample {
    Node head;
    void prepend(int value) {
        Node node = new Node(value);
        node.next = head;
        head = node;
    }
    void append(int value) {
        Node node = new Node(value);
        if (head == null) { head = node; return; }
        Node current = head;
        while (current.next != null) current = current.next;
        current.next = node;
    }
}`
  },
  tree: {
    javascript: `class Node {
  constructor(value) {
    this.value = value;
    this.left = this.right = null;
  }
}
function insert(root, value) {
  if (!root) return new Node(value);
  if (value < root.value) root.left = insert(root.left, value);
  else if (value > root.value) root.right = insert(root.right, value);
  return root;
}
function search(root, value) {
  if (!root || root.value === value) return root;
  return value < root.value
    ? search(root.left, value)
    : search(root.right, value);
}
function inorder(node, out = []) {
  if (node) {
    inorder(node.left, out);
    out.push(node.value);
    inorder(node.right, out);
  }
  return out;
}`,
    c: `#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *left, *right;
} Node;

Node *insert(Node *root, int value) {
    if (!root) {
        Node *node = malloc(sizeof(Node));
        node->value = value;
        node->left = node->right = NULL;
        return node;
    }
    if (value < root->value) root->left = insert(root->left, value);
    else if (value > root->value) root->right = insert(root->right, value);
    return root;
}
Node *search(Node *root, int value) {
    if (!root || root->value == value) return root;
    return value < root->value
        ? search(root->left, value) : search(root->right, value);
}`,
    java: `class Node {
    int value;
    Node left, right;
    Node(int value) { this.value = value; }
}

class BinarySearchTree {
    Node insert(Node root, int value) {
        if (root == null) return new Node(value);
        if (value < root.value) root.left = insert(root.left, value);
        else if (value > root.value) root.right = insert(root.right, value);
        return root;
    }
    Node search(Node root, int value) {
        if (root == null || root.value == value) return root;
        return value < root.value
            ? search(root.left, value) : search(root.right, value);
    }
}`
  },
  trie: {
    javascript: `class TrieNode {
  constructor() { this.children = new Map(); this.isWord = false; }
}
class Trie {
  constructor() { this.root = new TrieNode(); }
  insert(word) {
    let node = this.root;
    for (const char of word.toLowerCase()) {
      if (!node.children.has(char)) node.children.set(char, new TrieNode());
      node = node.children.get(char);
    }
    node.isWord = true;
  }
  search(word) {
    let node = this.root;
    for (const char of word.toLowerCase()) {
      node = node.children.get(char);
      if (!node) return false;
    }
    return node.isWord;
  }
  startsWith(prefix) {
    let node = this.root;
    for (const char of prefix.toLowerCase()) {
      node = node.children.get(char);
      if (!node) return false;
    }
    return true;
  }
}`,
    c: `#include <stdbool.h>
#include <stdlib.h>
#define ALPHABET 26

typedef struct TrieNode {
    struct TrieNode *child[ALPHABET];
    bool isWord;
} TrieNode;

TrieNode *makeNode(void) { return calloc(1, sizeof(TrieNode)); }
void insert(TrieNode *root, const char *word) {
    TrieNode *node = root;
    for (; *word; word++) {
        int i = *word - 'a';
        if (!node->child[i]) node->child[i] = makeNode();
        node = node->child[i];
    }
    node->isWord = true;
}
bool search(TrieNode *root, const char *word) {
    TrieNode *node = root;
    for (; *word; word++) {
        node = node->child[*word - 'a'];
        if (!node) return false;
    }
    return node->isWord;
}`,
    java: `class TrieNode {
    TrieNode[] child = new TrieNode[26];
    boolean isWord;
}

class Trie {
    private final TrieNode root = new TrieNode();
    void insert(String word) {
        TrieNode node = root;
        for (char ch : word.toLowerCase().toCharArray()) {
            int i = ch - 'a';
            if (node.child[i] == null) node.child[i] = new TrieNode();
            node = node.child[i];
        }
        node.isWord = true;
    }
    boolean search(String word) {
        TrieNode node = root;
        for (char ch : word.toLowerCase().toCharArray()) {
            node = node.child[ch - 'a'];
            if (node == null) return false;
        }
        return node.isWord;
    }
}`
  },
  hashTable: {
    javascript: `const DELETED = Symbol("deleted");
class HashTable {
  constructor(capacity = 8) {
    this.slots = Array(capacity).fill(null);
  }
  hash(key) { return ((key % this.slots.length) + this.slots.length) % this.slots.length; }
  insert(key) {
    const start = this.hash(key);
    let firstDeleted = -1;
    for (let step = 0; step < this.slots.length; step++) {
      const i = (start + step) % this.slots.length;
      if (this.slots[i] === key) return false;
      if (this.slots[i] === DELETED && firstDeleted < 0) firstDeleted = i;
      if (this.slots[i] === null) {
        this.slots[firstDeleted < 0 ? i : firstDeleted] = key;
        return true;
      }
    }
    if (firstDeleted >= 0) { this.slots[firstDeleted] = key; return true; }
    return false;
  }
  search(key) {
    const start = this.hash(key);
    for (let step = 0; step < this.slots.length; step++) {
      const i = (start + step) % this.slots.length;
      if (this.slots[i] === null) return -1;
      if (this.slots[i] === key) return i;
    }
    return -1;
  }
  remove(key) {
    const index = this.search(key);
    if (index < 0) return false;
    this.slots[index] = DELETED;
    return true;
  }
}`,
    c: `#include <stdbool.h>
#define CAPACITY 8
typedef enum { EMPTY, OCCUPIED, DELETED } State;
typedef struct { int key; State state; } Slot;
typedef struct { Slot slots[CAPACITY]; } HashTable;

void init(HashTable *table) {
    for (int i = 0; i < CAPACITY; i++) table->slots[i].state = EMPTY;
}
int hashIndex(int key) { return ((key % CAPACITY) + CAPACITY) % CAPACITY; }
int search(HashTable *table, int key) {
    int start = hashIndex(key);
    for (int step = 0; step < CAPACITY; step++) {
        int i = (start + step) % CAPACITY;
        Slot slot = table->slots[i];
        if (slot.state == EMPTY) return -1;
        if (slot.state == OCCUPIED && slot.key == key) return i;
    }
    return -1;
}
bool insert(HashTable *table, int key) {
    int start = hashIndex(key), firstDeleted = -1;
    for (int step = 0; step < CAPACITY; step++) {
        int i = (start + step) % CAPACITY;
        Slot *slot = &table->slots[i];
        if (slot->state == OCCUPIED && slot->key == key) return false;
        if (slot->state == DELETED && firstDeleted < 0) firstDeleted = i;
        if (slot->state == EMPTY) {
            int target = firstDeleted < 0 ? i : firstDeleted;
            table->slots[target] = (Slot){key, OCCUPIED};
            return true;
        }
    }
    if (firstDeleted >= 0) {
        table->slots[firstDeleted] = (Slot){key, OCCUPIED};
        return true;
    }
    return false;
}
bool removeKey(HashTable *table, int key) {
    int i = search(table, key);
    if (i < 0) return false;
    table->slots[i].state = DELETED;
    return true;
}`,
    java: `class LinearProbingHashTable {
    private final int[] keys;
    private final byte[] state; // 0 empty, 1 occupied, 2 deleted

    LinearProbingHashTable(int capacity) {
        keys = new int[capacity];
        state = new byte[capacity];
    }
    private int hash(int key) { return Math.floorMod(key, keys.length); }
    int search(int key) {
        int start = hash(key);
        for (int step = 0; step < keys.length; step++) {
            int i = (start + step) % keys.length;
            if (state[i] == 0) return -1;
            if (state[i] == 1 && keys[i] == key) return i;
        }
        return -1;
    }
    boolean insert(int key) {
        int start = hash(key), firstDeleted = -1;
        for (int step = 0; step < keys.length; step++) {
            int i = (start + step) % keys.length;
            if (state[i] == 1 && keys[i] == key) return false;
            if (state[i] == 2 && firstDeleted < 0) firstDeleted = i;
            if (state[i] == 0) {
                int target = firstDeleted < 0 ? i : firstDeleted;
                keys[target] = key; state[target] = 1;
                return true;
            }
        }
        if (firstDeleted >= 0) {
            keys[firstDeleted] = key; state[firstDeleted] = 1;
            return true;
        }
        return false;
    }
    boolean remove(int key) {
        int i = search(key);
        if (i < 0) return false;
        state[i] = 2; // deleted tombstone keeps later probes searchable
        return true;
    }
}`
  }
};
