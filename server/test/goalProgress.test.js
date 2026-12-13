import assert from 'node:assert/strict';
import test from 'node:test';
import { buildGoalProgress } from '../src/utils/goalProgress.js';

test('body goal progress is capped and achieved when its target is reached', () => {
	const progress = buildGoalProgress({
		goalType: 'body',
		targetValue: 10,
		currentValue: 12,
	});

	assert.equal(progress.progressPercent, 100);
	assert.equal(progress.isAchieved, true);
});

test('an exercise goal requires the target reps at or above the target weight', () => {
	const progress = buildGoalProgress(
		{
			goalType: 'exercise',
			exerciseUserLibraryId: 'exercise-1',
			targetWeight: 100,
			targetReps: 5,
		},
		[
			{
				exerciseUserLibraryId: { _id: 'exercise-1', name: 'Squat' },
				weights: [{ weight: 110, sets: [2] }],
			},
		]
	);

	assert.equal(progress.isAchieved, false);
	assert.equal(progress.bestRepsAtTargetWeight, 2);
	assert.equal(progress.repsProgressPercent, 40);
});

test('a later heavier low-rep entry does not erase an achieved exercise goal', () => {
	const progress = buildGoalProgress(
		{
			goalType: 'exercise',
			exerciseUserLibraryId: 'exercise-1',
			targetWeight: 100,
			targetReps: 5,
		},
		[
			{
				exerciseUserLibraryId: { _id: 'exercise-1', name: 'Squat' },
				trainingDateId: { date: '2026-01-01T00:00:00.000Z' },
				weights: [{ weight: 100, sets: [5] }],
			},
			{
				exerciseUserLibraryId: { _id: 'exercise-1', name: 'Squat' },
				trainingDateId: { date: '2026-02-01T00:00:00.000Z' },
				weights: [{ weight: 110, sets: [2] }],
			},
		]
	);

	assert.equal(progress.isAchieved, true);
	assert.equal(progress.highestWeight, 110);
	assert.equal(progress.matchedReps, 2);
	assert.equal(progress.bestRepsAtTargetWeight, 5);
	assert.equal(progress.repsProgressPercent, 100);
	assert.equal(progress.achievedAt.toISOString(), '2026-01-01T00:00:00.000Z');
});
