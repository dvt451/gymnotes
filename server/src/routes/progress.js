import express from 'express';
import TrainingDate from '../models/TrainingDate.js';
import ExerciseEntry from '../models/ExerciseEntry.js';
import ExerciseUserLibrary, {
	DEFAULT_MUSCLE_GROUP,
	normalizeMuscleGroup,
} from '../models/ExerciseUserLibrary.js';
import UserMuscleGroup from '../models/UserMuscleGroup.js';
import { authMiddleware } from '../middleware/auth.js';
import { buildMuscleGroupList } from '../utils/muscleGroups.js';

const router = express.Router();

const roundValue = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const getValidWeights = (weights = []) =>
	Array.isArray(weights)
		? weights.filter((item) => {
			const nextWeight = Number(item?.weight);
			return Number.isFinite(nextWeight) && nextWeight >= 0;
		})
		: [];

const calculateProgressPercent = (lowestWeight, highestWeight) => {
	if (lowestWeight <= 0) {
		return null;
	}

	return roundValue(((highestWeight - lowestWeight) / lowestWeight) * 100);
};

const createEmptySummary = () => ({
	lowestWeight: 0,
	highestWeight: 0,
	addedWeight: 0,
	progressPercentTotal: 0,
	progressPercentCount: 0,
	exercisesTracked: 0,
});

const finalizeSummary = (summary) => {
	const lowestWeight = roundValue(summary.lowestWeight);
	const highestWeight = roundValue(summary.highestWeight);
	const addedWeight = roundValue(highestWeight - lowestWeight);
	const progressPercent = summary.progressPercentCount > 0
		? roundValue(summary.progressPercentTotal / summary.progressPercentCount)
		: summary.exercisesTracked === 0
			? 0
			: null;

	return {
		lowestWeight,
		highestWeight,
		addedWeight,
		progressPercent,
		exercisesTracked: summary.exercisesTracked,
	};
};

const normalizeDateValue = (value) => {
	if (!value) return '';
	if (value instanceof Date) {
		return value.toISOString().slice(0, 10);
	}

	const dateString = String(value).trim();
	if (!dateString) return '';

	const [year, month, day] = dateString.split('-').map((part) => Number(part));
	if (!year || !month || !day) return '';

	const normalized = new Date(Date.UTC(year, month - 1, day));
	return normalized.toISOString().slice(0, 10);
};

const getCalendarDays = (firstDate, lastDate) => {
	if (!firstDate || !lastDate) return 0;

	const start = new Date(`${normalizeDateValue(firstDate)}T00:00:00.000Z`);
	const end = new Date(`${normalizeDateValue(lastDate)}T00:00:00.000Z`);

	if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;

	return Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
};

const isDateWithinRange = (value, startDate, endDate) => {
	if (!value) return false;

	const candidateDate = normalizeDateValue(value);
	if (!candidateDate) return false;

	if (startDate && candidateDate < startDate) return false;
	if (endDate && candidateDate > endDate) return false;

	return true;
};

router.use(authMiddleware);

router.get('/', async (req, res) => {
	try {
		const startDate = normalizeDateValue(req.query.startDate);
		const endDate = normalizeDateValue(req.query.endDate);

		const allTrainingDates = await TrainingDate.find({ userId: req.userId })
			.sort({ date: 1, createdAt: 1 })
			.select('_id date trainingFileId')
			.lean();

		const filteredTrainingDates = allTrainingDates.filter((item) =>
			isDateWithinRange(item?.date, startDate, endDate)
		);

		const trainingDateMap = new Map(
			filteredTrainingDates.map((item) => [item._id.toString(), item])
		);
		const relevantTrainingDateIds = filteredTrainingDates.map((item) => item._id);

		const exerciseEntries = relevantTrainingDateIds.length
			? await ExerciseEntry.find({
				userId: req.userId,
				trainingDateId: { $in: relevantTrainingDateIds },
			})
				.select('exerciseUserLibraryId trainingDateId weights')
				.lean()
			: [];

		const weightedExerciseEntries = exerciseEntries.filter(
			(entry) => getValidWeights(entry?.weights).length > 0
		);

		const libraryIds = [
			...new Set(
				weightedExerciseEntries
					.map((entry) => entry?.exerciseUserLibraryId?.toString())
					.filter(Boolean)
			),
		];

		const libraryExercises = libraryIds.length
			? await ExerciseUserLibrary.find({
				userId: req.userId,
				_id: { $in: libraryIds },
			})
				.select('_id name muscleGroup')
				.lean()
			: [];

		const libraryMap = new Map(
			libraryExercises.map((item) => [item._id.toString(), item])
		);

		const customGroups = await UserMuscleGroup.find({ userId: req.userId })
			.sort({ name: 1 })
			.select('name')
			.lean();
		const allMuscleGroups = buildMuscleGroupList(customGroups.map((item) => item.name));

		const exerciseProgressMap = new Map();
		const weightedTrainingDateIds = new Set();

		for (const entry of weightedExerciseEntries) {
			const exerciseId = entry?.exerciseUserLibraryId?.toString();
			const trainingDateId = entry?.trainingDateId?.toString();
			const trainingDate = trainingDateMap.get(trainingDateId);
			const entryDate = normalizeDateValue(trainingDate?.date);

			if (!exerciseId || !entryDate) continue;

			weightedTrainingDateIds.add(trainingDateId);

			const libraryExercise = libraryMap.get(exerciseId);
			const validEntryWeights = getValidWeights(entry?.weights).map((item) =>
				Number(item.weight)
			);
			const entryWeight = validEntryWeights.reduce((max, weight) => Math.max(max, weight), 0);
			const entryLowestWeight = validEntryWeights.reduce(
				(min, weight) => Math.min(min, weight),
				Number.POSITIVE_INFINITY
			);
			const muscleGroup = normalizeMuscleGroup(
				libraryExercise?.muscleGroup,
				allMuscleGroups
			);

			const existingExercise = exerciseProgressMap.get(exerciseId);
			const nextExercise = existingExercise || {
				exerciseId,
				name: libraryExercise?.name || 'Unknown Exercise',
				muscleGroup: muscleGroup || DEFAULT_MUSCLE_GROUP,
				lowestWeight: entryLowestWeight,
				highestWeight: entryWeight,
			};

			nextExercise.lowestWeight = Math.min(nextExercise.lowestWeight, entryLowestWeight);
			nextExercise.highestWeight = Math.max(nextExercise.highestWeight, entryWeight);

			exerciseProgressMap.set(exerciseId, nextExercise);
		}

		const trainingDates = filteredTrainingDates.filter((item) =>
			weightedTrainingDateIds.has(item._id.toString())
		);
		const trainingDayKeys = [...new Set(
			trainingDates.map((item) => normalizeDateValue(item.date)).filter(Boolean)
		)].sort();
		const periodFirstDate = trainingDayKeys[0] || null;
		const periodLastDate = trainingDayKeys[trainingDayKeys.length - 1] || null;
		const trainingFileIds = new Set(
			trainingDates
				.map((item) => item?.trainingFileId?.toString())
				.filter(Boolean)
		);

		const exercises = Array.from(exerciseProgressMap.values())
			.map((item) => ({
				exerciseId: item.exerciseId,
				name: item.name,
				muscleGroup: item.muscleGroup,
				lowestWeight: item.lowestWeight,
				highestWeight: item.highestWeight,
				addedWeight: roundValue(item.highestWeight - item.lowestWeight),
				progressPercent: calculateProgressPercent(item.lowestWeight, item.highestWeight),
			}))
			.sort((left, right) => left.name.localeCompare(right.name));

		const overallSummary = createEmptySummary();
		const muscleGroupSummaries = new Map(
			allMuscleGroups.map((group) => [group, createEmptySummary()])
		);

		for (const exercise of exercises) {
			overallSummary.lowestWeight += exercise.lowestWeight;
			overallSummary.highestWeight += exercise.highestWeight;
			overallSummary.exercisesTracked += 1;
			if (exercise.progressPercent !== null) {
				overallSummary.progressPercentTotal += exercise.progressPercent;
				overallSummary.progressPercentCount += 1;
			}

			const groupSummary =
				muscleGroupSummaries.get(exercise.muscleGroup) || createEmptySummary();
			groupSummary.lowestWeight += exercise.lowestWeight;
			groupSummary.highestWeight += exercise.highestWeight;
			groupSummary.exercisesTracked += 1;
			if (exercise.progressPercent !== null) {
				groupSummary.progressPercentTotal += exercise.progressPercent;
				groupSummary.progressPercentCount += 1;
			}
			muscleGroupSummaries.set(exercise.muscleGroup, groupSummary);
		}

		res.json({
			success: true,
			period: {
				firstDate: periodFirstDate,
				lastDate: periodLastDate,
				trainingDays: trainingDayKeys.length,
				calendarDays: getCalendarDays(periodFirstDate, periodLastDate),
				trainingFiles: trainingFileIds.size,
				trackedExercises: exercises.length,
			},
			overall: finalizeSummary(overallSummary),
			muscleGroups: allMuscleGroups.map((group) => ({
				muscleGroup: group,
				...finalizeSummary(muscleGroupSummaries.get(group) || createEmptySummary()),
			})),
			exercises,
		});
	} catch (err) {
		res.status(500).json({
			success: false,
			message: 'Failed to load progress statistics',
		});
	}
});

export default router;
