import assert from 'node:assert/strict';
import test from 'node:test';
import {
	buildMuscleGroupList,
	normalizeMuscleGroup,
	sanitizeMuscleGroupName,
} from '../src/utils/muscleGroups.js';

test('muscle group list normalizes whitespace and removes duplicates case-insensitively', () => {
	const groups = buildMuscleGroupList(['  Core  ', 'core', 'Upper   Back', 'Others']);

	assert.deepEqual(groups, [
		'Shoulders',
		'Chest',
		'Triceps',
		'Biceps',
		'Back',
		'Legs',
		'Core',
		'Upper Back',
		'Others',
	]);
});

test('blank muscle group names fall back to Others', () => {
	assert.equal(sanitizeMuscleGroupName('   '), 'Others');
	assert.equal(normalizeMuscleGroup(' chest '), 'Chest');
});
