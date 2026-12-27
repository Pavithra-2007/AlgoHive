const test = require('node:test');
const assert = require('node:assert/strict');
const sorts = require('./sorts.js');

for (const sort of sorts) {
  test(sort.name + ' sorts supported inputs', () => {
    const cases = [
      [7], [5, 5, 5], [1, 2, 3, 4], [9, 7, 5, 3, 1],
      [100, 1, 20, 20, 9, 0, 42],
      Array.from({length: 80}, (_, i) => (i * 37 + 13) % 101)
    ];
    for (const input of cases) {
      const actual = input.slice();
      let steps = 0;
      for (const event of sort.run(actual)) {
        assert.ok(['compare', 'write', 'read', 'split', 'merge'].includes(event.type));
        assert.ok(event.indices.every(i => i >= 0 && i < actual.length));
        assert.ok(++steps < 1000000, 'sort must terminate');
      }
      assert.deepEqual(actual, input.slice().sort((a, b) => a - b));
    }
  });
}
