import assert from 'node:assert/strict';
import test from 'node:test';
import {
	flattenPrevious,
	flattenWeights,
	getSetLabel,
	resolveCompletionValues,
} from './setTableUtils.js';

test('working sets are numbered while warm-up, failure and drop sets keep their letters', () => {
	const sets = [{ type: 'W' }, { type: 'N' }, { type: 'N' }, { type: 'F' }, { type: 'N' }, { type: 'D' }];
	assert.deepEqual(sets.map((_, index) => getSetLabel(sets, index)), ['W', '1', '2', 'F', '3', 'D']);
});

test('weight groups flatten to one row per set, including legacy object reps', () => {
	const rows = flattenWeights([
		{ _id: 'a', weight: 60, sets: [8, { reps: 7 }] },
		{ _id: 'b', weight: 62.5, sets: [6] },
	]);
	assert.deepEqual(
		rows.map(({ weightId, repIndex, weight, reps }) => [weightId, repIndex, weight, reps]),
		[['a', 0, 60, 8], ['a', 1, 60, 7], ['b', 0, 62.5, 6]]
	);
});

test('previous sets come from the most recent history entry', () => {
	const history = [
		{ weights: [{ _id: 'x', weight: 22, sets: [6] }] },
		{ weights: [{ _id: 'y', weight: 10, sets: [12] }] },
	];
	assert.deepEqual(flattenPrevious(history), [{ weight: 22, reps: 6 }]);
});

test('completion fills empty fields from previous and rejects missing values', () => {
	const previous = { weight: 22, reps: 6 };
	assert.deepEqual(resolveCompletionValues({ weight: '', reps: '', previous }), { weight: 22, reps: 6 });
	assert.deepEqual(resolveCompletionValues({ weight: '24,5', reps: '', previous }), { weight: 24.5, reps: 6 });
	assert.equal(resolveCompletionValues({ weight: '30', reps: '', previous: null }), null);
});
