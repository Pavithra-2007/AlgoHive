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

## Tests

With Node.js installed, run:

```sh
node --test sorts.test.js searches.test.js
```

## Project files

- `index.html` — page structure
- `style.css` — responsive styling and animations
- `app.js` — visualization and playback interface
- `sorts.js` — sorting algorithm generators
- `searches.js` — searching algorithm generators
- `algohive-logo.svg` — AlgoHive logo

The site is static and can be hosted directly from the repository root.
"# AlogoHive" 
