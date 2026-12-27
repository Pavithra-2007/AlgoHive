# AlgoHive

An interactive sorting visualizer built with HTML, CSS, and JavaScript.

## Run locally

Open `index.html` in a modern browser. No build step or installation is required.

Choose an algorithm on the home page to open its visualizer. Use the playback controls to start, pause, step forward or backward, reset, or generate a new array. Adjust the speed, array size, and input pattern to explore different cases.

## Algorithms

Quick, merge, heap, insertion, selection, bubble, shell, cocktail, comb, gnome, counting, and radix sort are included.

The detail pages show the current array, operation explanations, and time and space complexity. Merge sort also shows its split tree and temporary arrays.

## Searching algorithms

Linear, binary, jump, exponential, and interpolation search are included. Choose a target and step through each probe. All except linear search use sorted input.

## Algorithm Race

Open Algorithm Race from the home page to run two sorting algorithms on identical input. Start, pause, or advance one round at a time. Each lane tracks comparisons, writes, and visualized steps. Results compare step counts, including split and merge events, rather than wall-clock time.

## Code walkthrough and custom arrays

Each sorting and searching visualizer shows pseudocode with the current operation highlighted, plus JavaScript, C, and Java reference functions. Enter 2–160 whole numbers from 0 to 100 in the custom array field. Ordered searches sort the supplied values before searching.

## Stacks and queues

Open Stack or Queue from the home page to practice push and pop, or enqueue and dequeue. Capacity can be adjusted and recent operations are listed.

Open Linked List to add nodes at either end, remove or find a value, and follow the head-to-tail pointers in the visual representation.

Open Binary Search Tree to insert and search whole numbers or inspect inorder, preorder, and postorder traversals. Open Trie to store words, search for exact words, and check prefixes.

Open Hash Table to insert, search, and delete integer keys. It uses modulo hashing and linear probing, and marks deleted slots so searches can continue through a collision chain.

Each data structure lab includes JavaScript, C, and Java reference implementations.

## Graph algorithms

Open Graph Algorithms from the home page to step through breadth-first search, depth-first search, Dijkstra’s algorithm, Bellman–Ford, Prim’s algorithm, or Kruskal’s algorithm on an eight-node weighted network. Choose the start node and watch the frontier, visit order, edge checks, and shortest distances. JavaScript, C, and Java reference code is available for each graph algorithm. Use the graph editor to add or move nodes, connect nodes, remove nodes, and update edge weights. Save custom graphs in the current browser or copy a share link containing the graph, chosen algorithm, and start node.

## Interactive Quiz

Predict the next pair of positions for sorting algorithms, or the next position checked for searching algorithms. Answers include immediate feedback and a score.

## Tests

With Node.js installed, run:

```sh
node --test sorts.test.js searches.test.js race.test.js learning.test.js
```

## Project files

- `index.html` — page structure
- `style.css` — responsive styling and animations
- `app.js` — visualization and playback interface
- `sorts.js` — sorting algorithm generators
- `searches.js` — searching algorithm generators
- `race-engine.js` and `race.js` — race state and interface
- `graph-engine.js`, `graph.js`, and `graph-code-*.js` — graph algorithms, editor, saved graphs, share links, and reference code
- `structures-engine.js` and `structures.js` — stack and queue interactions
- `linked-list-engine.js` and `linked-list.js` — singly linked list operations and visualization
- `tree-engine.js` and `tree.js` — binary search tree operations, search path, and traversals
- `trie-engine.js` and `trie.js` — word and prefix operations with shared character paths
- `hash-table-engine.js` and `hash-table.js` — open-addressed hash table with linear probing
- `data-structure-code.js` and `data-structure-code-ui.js` — JavaScript, C, and Java examples for the data structure labs
- `learning.js` — pseudocode and custom-array validation
- `algorithm-code.js`, `algorithm-code-c.js`, and `algorithm-code-java.js` — reference functions in JavaScript, C, and Java
- `algohive-logo.svg` — AlgoHive logo

The site is static and can be hosted directly from the repository root.
"# AlogoHive" 
