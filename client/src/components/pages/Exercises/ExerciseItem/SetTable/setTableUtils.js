export const SET_TYPES = {
	WARMUP: 'W',
	NORMAL: 'N',
	FAILURE: 'F',
	DROP: 'D',
};

const VALID_TYPES = new Set(Object.values(SET_TYPES));

export const normalizeSetType = (type) => (VALID_TYPES.has(type) ? type : SET_TYPES.NORMAL);

// Reps are stored either as plain numbers or as { reps } objects (legacy data).
export const getRepsValue = (value) => {
	const reps = Number(value && typeof value === 'object' ? value.reps : value);
	return Number.isFinite(reps) ? reps : 0;
};

export const parseDecimal = (value) => {
	const parsed = parseFloat(String(value ?? '').replace(',', '.'));
	return Number.isFinite(parsed) ? parsed : null;
};

export const parseInteger = (value) => {
	const parsed = parseInt(String(value ?? ''), 10);
	return Number.isFinite(parsed) ? parsed : null;
};

// The server keeps sets grouped by weight; the table shows one row per set.
export const flattenWeights = (weights = []) =>
	weights.flatMap((group) =>
		(group.sets || []).map((setValue, repIndex) => ({
			weightId: group._id,
			repIndex,
			groupSize: group.sets.length,
			weight: group.weight,
			reps: getRepsValue(setValue),
		}))
	);

export const flattenPrevious = (historyEntries = [], fallbackWeights = []) => {
	const latest = Array.isArray(historyEntries) && historyEntries.length > 0
		? historyEntries[0]?.weights
		: fallbackWeights;

	return flattenWeights(Array.isArray(latest) ? latest : []).map(({ weight, reps }) => ({ weight, reps }));
};

export const formatPrevious = (previous) =>
	previous ? `${previous.weight} kg × ${previous.reps}` : '—';

// Working sets are numbered 1, 2, 3... and warm-ups, failure and drop sets are skipped.
export const getSetLabel = (sets, index) => {
	const type = sets[index].type;
	if (type !== SET_TYPES.NORMAL) return type;

	let workingIndex = 0;
	for (let i = 0; i <= index; i += 1) {
		if (sets[i].type === SET_TYPES.NORMAL) workingIndex += 1;
	}
	return String(workingIndex);
};

export const attachPrevious = (sets, previousSets) =>
	sets.map((set, index) => ({ ...set, previous: previousSets[index] || null }));

// Fills empty KG / REPS from PREVIOUS. Returns null when a value is still missing.
export const resolveCompletionValues = ({ weight, reps, previous }) => {
	const resolvedWeight = parseDecimal(weight) ?? previous?.weight ?? null;
	const resolvedReps = parseInteger(reps) ?? previous?.reps ?? null;

	if (!(resolvedWeight > 0) || !(resolvedReps > 0)) return null;
	return { weight: resolvedWeight, reps: resolvedReps };
};
