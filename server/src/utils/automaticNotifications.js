import Goal from '../models/Goal.js';
import Notification from '../models/Notification.js';
import { buildGoalProgress, loadUserExerciseEntries } from './goalProgress.js';

export const createAutomaticNotification = async (userId, message, type) => {
	try {
		await Notification.create({ userId, message, type });
	} catch (error) {
		console.error('Failed to create automatic notification:', error);
	}
};

const loadMatchingExerciseGoals = async (userId, exerciseLibraryId) => {
	const goals = await Goal.find({
		userId,
		goalType: 'exercise',
		...(exerciseLibraryId
			? { $or: [{ exerciseUserLibraryId: exerciseLibraryId }, { exerciseUserLibraryId: null }] }
			: {}),
	}).lean();
	const entries = await loadUserExerciseEntries(userId, exerciseLibraryId);
	const exerciseName = entries[0]?.exerciseUserLibraryId?.name?.trim().toLowerCase();

	return {
		goals: goals.filter((goal) =>
			goal.exerciseUserLibraryId
				? !exerciseLibraryId || String(goal.exerciseUserLibraryId) === String(exerciseLibraryId)
				: !exerciseName || goal.exerciseName?.trim().toLowerCase() === exerciseName
		),
		entries,
	};
};

export const captureExerciseGoalAchievementState = async (userId, exerciseLibraryId) => {
	try {
		const { goals, entries } = await loadMatchingExerciseGoals(userId, exerciseLibraryId);
		if (goals.length === 0) return [];

		return goals.map((goal) => ({
			goal,
			isAchieved: buildGoalProgress(goal, entries).isAchieved,
		}));
	} catch (error) {
		console.error('Failed to check exercise goal state before update:', error);
		return null;
	}
};

export const notifyNewlyAchievedExerciseGoals = async (userId, previousState, exerciseLibraryId) => {
	if (!previousState) return;

	try {
		const { goals, entries } = await loadMatchingExerciseGoals(userId, exerciseLibraryId);
		if (goals.length === 0) return;

		const previouslyAchieved = new Map(
			previousState.map(({ goal, isAchieved }) => [String(goal._id), isAchieved])
		);
		const achievedGoals = goals.filter((goal) =>
			!previouslyAchieved.get(String(goal._id)) && buildGoalProgress(goal, entries).isAchieved
		);

		if (achievedGoals.length === 0) return;

		await Notification.insertMany(
			achievedGoals.map((goal) => ({
				userId,
				type: 'goal',
				message: `Goal achieved: ${goal.exerciseName} - ${goal.targetWeight} kg for ${goal.targetReps} reps.`,
			}))
		);
	} catch (error) {
		console.error('Failed to create exercise goal notifications:', error);
	}
};
