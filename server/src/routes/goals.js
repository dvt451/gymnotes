import express from 'express';
import mongoose from 'mongoose';
import ExerciseUserLibrary from '../models/ExerciseUserLibrary.js';
import Goal from '../models/Goal.js';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';
import {
	buildGoalProgress,
	loadUserExerciseEntries,
	normalizeString,
	parseGoalType,
	parseNumber,
} from '../utils/goalProgress.js';
import { createAutomaticNotification } from '../utils/automaticNotifications.js';

const router = express.Router();
router.use(authMiddleware);

const isValidObjectId = (value) => mongoose.isValidObjectId(value);

const parsePositiveNumber = (value) => {
	const numberValue = Number(value);
	return Number.isFinite(numberValue) && numberValue >= 0 ? numberValue : null;
};

const buildGoalResponse = (goal, entries, userWeight) => {
	const effectiveGoal = parseGoalType(goal.goalType) === 'weight' ? { ...goal, currentValue: userWeight } : goal;
	const progress = buildGoalProgress(effectiveGoal, entries);
	return {
		_id: goal._id,
		goalType: parseGoalType(goal.goalType),
		exerciseUserLibraryId: goal.exerciseUserLibraryId || null,
		exerciseName: goal.exerciseName || '',
		bodyPart: goal.bodyPart || '',
		measurementUnit: goal.measurementUnit || '',
		targetWeight: goal.targetWeight ?? null,
		targetValue: goal.targetValue ?? null,
		currentValue: effectiveGoal.currentValue ?? null,
		startingValue: goal.startingValue ?? null,
		targetSets: goal.targetSets,
		targetReps: goal.targetReps,
		isCompleted: Boolean(goal.isCompleted),
		notes: goal.notes || '',
		createdAt: goal.createdAt,
		updatedAt: goal.updatedAt,
		progress,
	};
};

router.get('/', async (req, res) => {
	try {
		const goals = await Goal.find({ userId: req.userId }).sort({ createdAt: -1 }).lean();
		const entries = await loadUserExerciseEntries(req.userId);
		const user = await User.findById(req.userId).select('weight').lean();
		if (!user) return res.status(404).json({ message: 'User not found' });

		const mappedGoals = goals.map((goal) => buildGoalResponse(goal, entries, user.weight));
		res.json({ success: true, goals: mappedGoals });
	} catch (err) {
		res.status(500).json({ success: false, message: 'Failed to load goals' });
	}
});

router.post('/', async (req, res) => {
	try {
		const goalType = parseGoalType(req.body.goalType);
		const notes = normalizeString(req.body.notes || '');
		const exerciseName = normalizeString(req.body.exerciseName);
		const exerciseUserLibraryId = req.body.exerciseUserLibraryId;

		if (goalType === 'exercise') {
			const rawTargetWeight = parsePositiveNumber(req.body.targetWeight);
			const rawTargetSets = parsePositiveNumber(req.body.targetSets);
			const rawTargetReps = parsePositiveNumber(req.body.targetReps);

			if (!exerciseName && !exerciseUserLibraryId) {
				return res.status(400).json({ message: 'Exercise name is required' });
			}

			if (!Number.isFinite(rawTargetWeight) || rawTargetWeight <= 0) {
				return res.status(400).json({ message: 'Target weight must be a positive number' });
			}

			const targetSets = Number.isFinite(rawTargetSets) && rawTargetSets > 0 ? rawTargetSets : 1;
			const targetReps = Number.isFinite(rawTargetReps) ? rawTargetReps : 0;

			let finalExerciseName = exerciseName;
			let finalExerciseUserLibraryId = null;

			if (exerciseUserLibraryId && isValidObjectId(exerciseUserLibraryId)) {
				const libraryExercise = await ExerciseUserLibrary.findOne({
					_id: exerciseUserLibraryId,
					userId: req.userId,
				}).lean();

				if (libraryExercise) {
					finalExerciseName = libraryExercise.name;
					finalExerciseUserLibraryId = libraryExercise._id;
				}
			}

			if (!finalExerciseName) {
				return res.status(400).json({ message: 'Exercise name is required' });
			}

			const goal = await Goal.create({
				userId: req.userId,
				goalType: 'exercise',
				exerciseUserLibraryId: finalExerciseUserLibraryId,
				exerciseName: finalExerciseName,
				targetWeight: rawTargetWeight,
				targetSets,
				targetReps,
				notes,
			});

			const entries = await loadUserExerciseEntries(req.userId);
			const mappedGoal = buildGoalResponse(goal.toObject(), entries);
			if (mappedGoal.progress.isAchieved) {
				await createAutomaticNotification(
					req.userId,
					`Goal achieved: ${mappedGoal.exerciseName} - ${mappedGoal.targetWeight} kg for ${mappedGoal.targetReps} reps.`,
					'goal'
				);
			}
			return res.status(201).json({ success: true, goal: mappedGoal });
		}

		if (goalType === 'body') {
			const bodyPart = normalizeString(req.body.bodyPart);
			const measurementUnit = normalizeString(req.body.measurementUnit).toLowerCase();
			const targetValue = parsePositiveNumber(req.body.targetValue);
			const currentValue = parseNumber(req.body.currentValue, 0);

			if (!bodyPart) {
				return res.status(400).json({ message: 'Body part is required' });
			}

			if (measurementUnit !== 'cm') {
				return res.status(400).json({ message: 'Body measurements must be in cm' });
			}

			if (!Number.isFinite(targetValue) || targetValue <= 0) {
				return res.status(400).json({ message: 'Target value must be a positive number' });
			}

			const goal = await Goal.create({
				userId: req.userId,
				goalType: 'body',
				exerciseName: bodyPart,
				bodyPart,
				measurementUnit,
				targetValue,
				currentValue,
				notes,
			});

			const entries = await loadUserExerciseEntries(req.userId);
			const mappedGoal = buildGoalResponse(goal.toObject(), entries);
			if (mappedGoal.progress.isAchieved) {
				await createAutomaticNotification(
					req.userId,
					`Goal achieved: ${mappedGoal.bodyPart} ${mappedGoal.targetValue} ${mappedGoal.measurementUnit}.`,
					'goal'
				);
			}
			return res.status(201).json({ success: true, goal: mappedGoal });
		}

		if (goalType === 'weight') {
			const targetValue = parsePositiveNumber(req.body.targetValue);
			if (!Number.isFinite(targetValue) || targetValue <= 0) {
				return res.status(400).json({ message: 'Target weight must be a positive number' });
			}
			const user = await User.findById(req.userId).select('weight').lean();
			if (!user) return res.status(404).json({ message: 'User not found' });
			if (!Number.isFinite(user.weight) || user.weight <= 0) {
				return res.status(400).json({ message: 'Set your current profile weight before creating a weight goal' });
			}
			await Goal.init();
			if (await Goal.exists({ userId: req.userId, goalType: 'weight' })) {
				return res.status(409).json({ message: 'You already have a body weight goal' });
			}
			const goal = await Goal.create({
				userId: req.userId,
				goalType: 'weight',
				exerciseName: 'Body weight',
				measurementUnit: 'kg',
				startingValue: user.weight,
				targetValue,
				notes,
			});
			return res.status(201).json({ success: true, goal: buildGoalResponse(goal.toObject(), [], user.weight) });
		}

		const skillName = normalizeString(req.body.skillName || exerciseName);
		if (!skillName) {
			return res.status(400).json({ message: 'Skill or trick name is required' });
		}

		const goal = await Goal.create({
			userId: req.userId,
			goalType: 'skill',
			exerciseName: skillName,
			isCompleted: Boolean(req.body.isCompleted),
			notes,
		});

		const entries = await loadUserExerciseEntries(req.userId);
		const mappedGoal = buildGoalResponse(goal.toObject(), entries);
		if (mappedGoal.progress.isAchieved) {
			await createAutomaticNotification(
				req.userId,
				`Goal achieved: ${mappedGoal.exerciseName}.`,
				'goal'
			);
		}
		return res.status(201).json({ success: true, goal: mappedGoal });
	} catch (err) {
		if (err.code === 11000 && parseGoalType(req.body.goalType) === 'weight') {
			return res.status(409).json({ message: 'You already have a body weight goal' });
		}
		res.status(500).json({ success: false, message: 'Failed to create goal' });
	}
});

router.patch('/:goalId', async (req, res) => {
	try {
		const goalId = req.params.goalId;
		if (!isValidObjectId(goalId)) {
			return res.status(400).json({ message: 'Invalid goal id' });
		}

		const goal = await Goal.findOne({ _id: goalId, userId: req.userId });
		if (!goal) {
			return res.status(404).json({ message: 'Goal not found' });
		}

		const goalType = parseGoalType(goal.goalType);
		const wasAchieved = buildGoalProgress(goal.toObject()).isAchieved;
		let userWeight;
		if (goalType === 'weight') {
			const targetValue = parsePositiveNumber(req.body.targetValue);
			if (!Number.isFinite(targetValue) || targetValue <= 0) {
				return res.status(400).json({ message: 'Target weight must be a positive number' });
			}
			const user = await User.findById(req.userId).select('weight').lean();
			if (!user) return res.status(404).json({ message: 'User not found' });
			if (!Number.isFinite(user.weight) || user.weight <= 0) {
				return res.status(400).json({ message: 'Set your current profile weight first' });
			}
			userWeight = user.weight;
			goal.startingValue = userWeight;
			goal.targetValue = targetValue;
			await goal.save();
		} else if (goalType === 'body') {
			const currentValue = parseNumber(req.body.currentValue, null);
			if (currentValue === null) {
				return res.status(400).json({ message: 'Current value is required' });
			}
			goal.currentValue = currentValue;
			await goal.save();
		} else if (goalType === 'skill') {
			goal.isCompleted = Boolean(req.body.isCompleted);
			await goal.save();
		} else {
			return res.status(400).json({ message: 'This goal type cannot be updated here' });
		}

		const entries = await loadUserExerciseEntries(req.userId);
		const updatedGoal = buildGoalResponse(goal.toObject(), entries, userWeight);
		if (!wasAchieved && updatedGoal.progress.isAchieved) {
			const goalName = updatedGoal.bodyPart || updatedGoal.exerciseName;
			await createAutomaticNotification(req.userId, `Goal achieved: ${goalName}.`, 'goal');
		}
		res.json({ success: true, goal: updatedGoal });
	} catch (err) {
		res.status(500).json({ success: false, message: 'Failed to update goal' });
	}
});

router.delete('/:goalId', async (req, res) => {
	try {
		const goalId = req.params.goalId;
		if (!isValidObjectId(goalId)) {
			return res.status(400).json({ message: 'Invalid goal id' });
		}

		const deleted = await Goal.findOneAndDelete({ _id: goalId, userId: req.userId });
		if (!deleted) {
			return res.status(404).json({ message: 'Goal not found' });
		}

		res.json({ success: true, message: 'Goal deleted' });
	} catch (err) {
		res.status(500).json({ success: false, message: 'Failed to delete goal' });
	}
});

export default router;
