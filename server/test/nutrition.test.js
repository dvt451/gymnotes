import assert from 'node:assert/strict';
import test from 'node:test';
import {
	isValidNutritionGoal,
	isValidNutritionIcon,
	normalizeCustomNutritionName,
} from '../src/utils/nutrition.js';
import User from '../src/models/User.js';

test('custom nutrition names are trimmed and internal whitespace is normalized', () => {
	assert.equal(normalizeCustomNutritionName('  Pre   workout  '), 'Pre workout');
});

test('custom nutrition names must contain 1 to 30 characters', () => {
	assert.equal(normalizeCustomNutritionName('   '), null);
	assert.equal(normalizeCustomNutritionName('x'.repeat(31)), null);
	assert.equal(normalizeCustomNutritionName(null), null);
});

test('nutrition goals accept bounded non-negative integers only', () => {
	assert.equal(isValidNutritionGoal(0), true);
	assert.equal(isValidNutritionGoal(999), true);
	assert.equal(isValidNutritionGoal(-1), false);
	assert.equal(isValidNutritionGoal(1000), false);
	assert.equal(isValidNutritionGoal(2.5), false);
	assert.equal(isValidNutritionGoal('2'), false);
});

test('nutrition icon keys are restricted to the supported set', () => {
	assert.equal(isValidNutritionIcon('droplet'), true);
	assert.equal(isValidNutritionIcon('not-an-icon'), false);
});

test('built-in nutrition icons are accepted for custom nutrition items', () => {
	for (const icon of ['water', 'meal', 'protein', 'vitamin']) {
		assert.equal(isValidNutritionIcon(icon), true);
		const user = new User({
			name: 'Test User',
			email: 'nutrition-icon-test@example.com',
			customNutritions: [{ name: 'Custom', icon }],
		});
		assert.equal(user.validateSync(), undefined);
		assert.equal(user.customNutritions[0].icon, icon);
	}
});

test('users receive default nutrition targets and custom nutrition defaults', () => {
	const user = new User({
		name: 'Test User',
		email: 'nutrition-test@example.com',
	});

	user.customNutritions.push({ name: 'Tea' });
	assert.deepEqual(user.nutritionGoals.toObject(), {
		water: 8,
		meal: 4,
		protein: 2,
		vitamin: 2,
	});
	assert.deepEqual(user.hiddenNutritionTypes, []);
	assert.equal(user.customNutritions[0].goal, 1);
	assert.equal(user.customNutritions[0].count, 0);
	assert.equal(user.customNutritions[0].icon, 'activity');
});

test('a custom nutrition item can be removed by its id', () => {
	const user = new User({
		name: 'Test User',
		email: 'nutrition-delete-test@example.com',
		customNutritions: [{ name: 'Tea' }],
	});
	const nutritionId = user.customNutritions[0]._id;

	user.customNutritions.pull(nutritionId);

	assert.equal(user.customNutritions.length, 0);
});
