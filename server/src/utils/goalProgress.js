import ExerciseEntry from '../models/ExerciseEntry.js';

export const normalizeString = (value) => String(value || '').trim();

export const parseNumber = (value, fallback = 0) => {
	const numberValue = Number(value);
	return Number.isFinite(numberValue) ? numberValue : fallback;
};

export const parseGoalType = (value) => {
	const goalType = normalizeString(value).toLowerCase();
	return ['body', 'skill', 'weight'].includes(goalType) ? goalType : 'exercise';
};

export const buildGoalProgress = (goal, entries = []) => {
	const goalType = parseGoalType(goal.goalType);

	if (goalType === 'weight') {
		const targetValue = parseNumber(goal.targetValue, 0);
		const startingValue = parseNumber(goal.startingValue, 0);
		const currentValue = parseNumber(goal.currentValue, 0);
		const distance = Math.abs(targetValue - startingValue);
		const isAchieved = targetValue > 0 && currentValue > 0 && startingValue > 0 &&
			(startingValue <= targetValue ? currentValue >= targetValue : currentValue <= targetValue);
		const progressPercent = isAchieved ? 100 : distance > 0 && currentValue > 0
			? Math.max(0, Math.min(100, Math.round(((distance - Math.abs(targetValue - currentValue)) / distance) * 100)))
			: 0;
		return { goalType, targetValue, startingValue, currentValue, progressPercent, isAchieved };
	}

	if (goalType === 'body') {
		const targetValue = parseNumber(goal.targetValue, 0);
		const currentValue = parseNumber(goal.currentValue, 0);
		const progressPercent = targetValue > 0 ? Math.min(100, Math.round((currentValue / targetValue) * 100)) : 0;
		const isAchieved = targetValue > 0 ? currentValue >= targetValue : false;

		return {
			goalType,
			targetValue,
			currentValue,
			progressPercent,
			isAchieved,
			achievedAt: isAchieved ? goal.updatedAt || new Date() : null,
		};
	}

	if (goalType === 'skill') {
		const isAchieved = Boolean(goal.isCompleted);
		return {
			goalType,
			isAchieved,
			progressPercent: isAchieved ? 100 : 0,
			achievedAt: isAchieved ? goal.updatedAt || new Date() : null,
		};
	}

	const targetWeight = parseNumber(goal.targetWeight, 1);
	const targetSets = parseNumber(goal.targetSets, 1);
	const targetReps = parseNumber(goal.targetReps, 0);
	const normalizedTargetWeight = targetWeight > 0 ? targetWeight : 1;
	const normalizedTargetSets = targetSets > 0 ? targetSets : 1;
	const normalizedTargetReps = targetReps > 0 ? targetReps : 0;

	const matchingEntries = entries.filter((entry) => {
		if (!entry || !Array.isArray(entry.weights)) return false;

		if (goal.exerciseUserLibraryId) {
			return (
				entry.exerciseUserLibraryId &&
				String(entry.exerciseUserLibraryId._id) === String(goal.exerciseUserLibraryId)
			);
		}

		const entryName = normalizeString(entry.exerciseUserLibraryId?.name);
		const goalName = normalizeString(goal.exerciseName);
		return entryName && goalName && entryName.toLowerCase() === goalName.toLowerCase();
	});

	let highestWeight = 0;
	let highestRepAtHighestWeight = 0;
	let bestRepsAtTargetWeight = 0;
	let hasReachedTargetReps = normalizedTargetReps === 0;
	let achievedAt = null;

	for (const entry of matchingEntries) {
		const date = entry.trainingDateId?.date || entry.trainingDateId;

		for (const weightRecord of entry.weights) {
			if (!Number.isFinite(weightRecord?.weight)) continue;
			const weightValue = Number(weightRecord.weight);
			const repsValuesAtWeight = Array.isArray(weightRecord.sets)
				? weightRecord.sets
					.map((rep) => Number(rep))
					.filter((repsValue) => Number.isFinite(repsValue) && repsValue >= 0)
				: [];
			const highestRepForWeight = repsValuesAtWeight.length > 0 ? Math.max(...repsValuesAtWeight) : 0;

			if (weightValue > highestWeight) {
				highestWeight = weightValue;
				highestRepAtHighestWeight = highestRepForWeight;
			} else if (weightValue === highestWeight) {
				highestRepAtHighestWeight = Math.max(highestRepAtHighestWeight, highestRepForWeight);
			}

			if (weightValue >= normalizedTargetWeight) {
				bestRepsAtTargetWeight = Math.max(bestRepsAtTargetWeight, highestRepForWeight);
				if (highestRepForWeight >= normalizedTargetReps) {
					hasReachedTargetReps = true;
					if (!achievedAt) {
						achievedAt = new Date(date || Date.now());
					}
				}
			}
		}
	}

	const currentWeight = highestWeight;
	const weightAchieved = currentWeight >= normalizedTargetWeight;
	const matchedReps = highestRepAtHighestWeight;
	const weightProgressPercent = Math.min(100, Math.round((currentWeight / normalizedTargetWeight) * 100));
	const repsProgressPercent = currentWeight < normalizedTargetWeight
		? 0
		: normalizedTargetReps > 0
			? Math.min(100, Math.round((bestRepsAtTargetWeight / normalizedTargetReps) * 100))
			: 100;
	const isAchieved = weightAchieved && hasReachedTargetReps;
	const finalAchievedAt = isAchieved && !achievedAt ? goal.updatedAt || new Date() : achievedAt;

	return {
		targetSets: normalizedTargetSets,
		targetReps: normalizedTargetReps,
		matchedReps,
		bestRepsAtTargetWeight,
		highestWeight,
		weightProgressPercent,
		repsProgressPercent,
		progressPercent: weightProgressPercent,
		weightAchieved,
		isAchieved,
		achievedAt: finalAchievedAt,
	};
};

export const loadUserExerciseEntries = async (userId, exerciseLibraryId = null) =>
	ExerciseEntry.find({
		userId,
		...(exerciseLibraryId ? { exerciseUserLibraryId: exerciseLibraryId } : {}),
	})
		.populate('exerciseUserLibraryId', 'name')
		.populate('trainingDateId', 'date')
		.lean();
