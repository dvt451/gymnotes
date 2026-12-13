import assert from 'node:assert/strict';
import test from 'node:test';
import { getGoalStatus, isNearGoal } from './goalStatus.js';

test('classifies completed, started and not started goals', () => {
	assert.equal(getGoalStatus({ progress: { isAchieved: true } }), 'completed');
	assert.equal(getGoalStatus({ progress: { highestWeight: 10 } }), 'in-progress');
	assert.equal(getGoalStatus({ goalType: 'skill', isCompleted: false }), 'not-started');
	assert.equal(getGoalStatus({ goalType: 'body', currentValue: 40 }), 'in-progress');
});

test('near goal uses a five-kilogram distance and excludes completed and measurement goals', () => {
	const exercise = { goalType: 'exercise', targetWeight: 50, progress: { highestWeight: 45 } };
	assert.equal(isNearGoal(exercise), true);
	assert.equal(isNearGoal({ ...exercise, progress: { highestWeight: 44 } }), false);
	assert.equal(isNearGoal({ ...exercise, progress: { highestWeight: 56 } }), false);
	assert.equal(isNearGoal({ ...exercise, progress: { highestWeight: 50, isAchieved: true } }), false);
	assert.equal(isNearGoal({ goalType: 'weight', targetValue: 70, currentValue: 75, progress: {} }), true);
	assert.equal(isNearGoal({ goalType: 'weight', targetValue: 80, currentValue: 74, progress: {} }), false);
	assert.equal(isNearGoal({ goalType: 'body', targetValue: 80, currentValue: 79 }), false);
});
