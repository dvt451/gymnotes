import { useEffect, useMemo, useRef, useState } from 'react';
import { getToken } from '../../../../utils/getToken';
import { startRestTimer } from '../../Timer/restTimerEvents';
import {
	SET_TYPES,
	attachPrevious,
	flattenPrevious,
	flattenWeights,
	normalizeSetType,
	parseDecimal,
	parseInteger,
	resolveCompletionValues,
} from './setTableUtils';

let draftCounter = 0;
const createDraft = (values = {}) => {
	draftCounter += 1;
	return {
		id: `draft-${draftCounter}`,
		type: SET_TYPES.NORMAL,
		weight: '',
		reps: '',
		completed: false,
		pending: false,
		invalid: false,
		...values,
	};
};

const typesStorageKey = (exerciseId) => `liftlog.setTypes.${exerciseId}`;

const readStoredTypes = (exerciseId) => {
	try {
		const stored = JSON.parse(localStorage.getItem(typesStorageKey(exerciseId)) || '[]');
		return Array.isArray(stored) ? stored.map(normalizeSetType) : [];
	} catch {
		return [];
	}
};

const withLength = (types, length) =>
	Array.from({ length }, (_, index) => normalizeSetType(types[index]));

const request = async (url, method, body) => {
	const token = await getToken();
	const response = await fetch(url, {
		method,
		headers: {
			...(body && { 'Content-Type': 'application/json' }),
			Authorization: `Bearer ${token}`,
		},
		body: body ? JSON.stringify(body) : undefined,
	});
	const data = (response.headers.get('content-type') || '').includes('application/json')
		? await response.json()
		: {};

	if (!response.ok) throw new Error(data?.message || 'Request failed');
	return data;
};

/*
 * Adapts the server model (weights[{ weight, sets: [reps] }]) to the flat set list used by
 * ExerciseSetTable. A set that is checked (completed) is stored on the server; unchecked
 * sets are local drafts. Set types (W/N/F/D) are kept in localStorage per exercise entry.
 */
export default function useExerciseSets({
	item,
	setExercises,
	date,
	trainingId,
	BASE_URL,
	prevHistoryEntries = [],
	prevWeights = [],
	restSeconds = 0,
}) {
	const exerciseId = item._id;
	const baseUrl = `${BASE_URL}/api/trainings/${trainingId}/dates/${date}/exercises/${exerciseId}`;

	const [drafts, setDrafts] = useState(() =>
		flattenWeights(item.weights).length === 0 ? [createDraft()] : []
	);
	const [edits, setEdits] = useState({});
	const [savedTypes, setSavedTypes] = useState(() => readStoredTypes(exerciseId));

	const rowsRef = useRef([]);
	const editsRef = useRef({});
	const weightsRef = useRef(item.weights || []);
	const queueRef = useRef(Promise.resolve());
	const savingRef = useRef(0);

	const savedSets = useMemo(() => flattenWeights(item.weights || []), [item.weights]);
	const previousSets = useMemo(
		() => flattenPrevious(prevHistoryEntries, prevWeights),
		[prevHistoryEntries, prevWeights]
	);

	const rows = useMemo(() => {
		const savedRows = savedSets.map((saved, savedIndex) => {
			const id = `saved-${savedIndex}`;
			const edit = edits[id] || {};
			return {
				...saved,
				id,
				kind: 'saved',
				savedIndex,
				type: normalizeSetType(savedTypes[savedIndex]),
				savedValues: { weight: saved.weight, reps: saved.reps },
				weight: edit.weight ?? String(saved.weight),
				reps: edit.reps ?? String(saved.reps),
				completed: true,
				pending: false,
				invalid: false,
			};
		});
		const draftRows = drafts.map((draft) => ({ ...draft, kind: 'draft' }));
		return attachPrevious([...savedRows, ...draftRows], previousSets);
	}, [savedSets, savedTypes, edits, drafts, previousSets]);

	useEffect(() => {
		rowsRef.current = rows;
		editsRef.current = edits;
		weightsRef.current = item.weights || [];
	}, [rows, edits, item.weights]);

	useEffect(() => {
		try {
			localStorage.setItem(typesStorageKey(exerciseId), JSON.stringify(savedTypes));
		} catch {
			// Storage can be unavailable (private mode); types then last for the session only.
		}
	}, [exerciseId, savedTypes]);

	const findRow = (id) => rowsRef.current.find((row) => row.id === id);

	const enqueue = (operation) => {
		savingRef.current += 1;
		queueRef.current = queueRef.current
			.then(operation)
			.catch((err) => {
				console.error('Set update failed:', err);
				alert(`Error: ${err.message}`);
			})
			.finally(() => {
				savingRef.current -= 1;
			});
	};

	const commitWeights = (updater) => {
		weightsRef.current = updater(weightsRef.current);
		setExercises((prev) =>
			prev.map((exercise) =>
				exercise._id === exerciseId
					? { ...exercise, weights: updater(exercise.weights || []) }
					: exercise
			)
		);
	};

	const clearEdit = (id) =>
		setEdits((prev) => {
			const next = { ...prev };
			delete next[id];
			return next;
		});

	// Sets are appended to the last weight group when the weight matches, to keep row order.
	const appendSet = async ({ weight, reps }, afterCommit) => {
		const weights = weightsRef.current;
		const savedCount = flattenWeights(weights).length;
		const lastGroup = weights[weights.length - 1];
		let groupId = lastGroup?._id;

		if (!lastGroup || Number(lastGroup.weight) !== weight) {
			const created = await request(`${baseUrl}/weights`, 'POST', { weight });
			groupId = created._id;
			commitWeights((current) => [...current, { ...created, sets: created.sets || [] }]);
		}

		await request(`${baseUrl}/weights/${groupId}/sets`, 'POST', { reps });
		commitWeights((current) =>
			current.map((group) =>
				group._id === groupId ? { ...group, sets: [...(group.sets || []), reps] } : group
			)
		);
		afterCommit?.(savedCount);
	};

	const removeSavedSet = async (row, afterCommit) => {
		await request(`${baseUrl}/weights/${row.weightId}/sets/${row.repIndex}`, 'DELETE');
		commitWeights((current) =>
			current.map((group) =>
				group._id === row.weightId
					? { ...group, sets: group.sets.filter((_, index) => index !== row.repIndex) }
					: group
			)
		);
		afterCommit?.();

		if (row.groupSize !== 1) return;
		try {
			await request(`${baseUrl}/weights/${row.weightId}`, 'DELETE');
			commitWeights((current) => current.filter((group) => group._id !== row.weightId));
		} catch (err) {
			console.error('Failed to remove empty weight group:', err);
		}
	};

	const completeDraft = (row) => {
		const values = resolveCompletionValues(row);
		if (!values) {
			setDrafts((prev) => prev.map((draft) => (draft.id === row.id ? { ...draft, invalid: true } : draft)));
			return;
		}

		setDrafts((prev) =>
			prev.map((draft) =>
				draft.id === row.id
					? {
						...draft,
						weight: String(values.weight),
						reps: String(values.reps),
						completed: true,
						pending: true,
						invalid: false,
					}
					: draft
			)
		);
		if (restSeconds > 0) startRestTimer(restSeconds);

		enqueue(async () => {
			try {
				await appendSet(values, (savedCount) => {
					setSavedTypes((prev) => [...withLength(prev, savedCount), row.type]);
					setDrafts((prev) => prev.filter((draft) => draft.id !== row.id));
				});
			} catch (err) {
				setDrafts((prev) =>
					prev.map((draft) => (draft.id === row.id ? { ...draft, completed: false, pending: false } : draft))
				);
				throw err;
			}
		});
	};

	const uncompleteSaved = (row) => {
		if (savingRef.current > 0) return;

		enqueue(() =>
			removeSavedSet(row, () => {
				setSavedTypes((prev) => prev.filter((_, index) => index !== row.savedIndex));
				setEdits({});
				setDrafts((prev) => [
					...prev,
					createDraft({
						type: row.type,
						weight: String(row.savedValues.weight),
						reps: String(row.savedValues.reps),
					}),
				]);
			})
		);
	};

	const commitSavedEdit = (row, edit = {}) => {
		const nextWeight = parseDecimal(edit.weight ?? row.weight);
		const nextReps = parseInteger(edit.reps ?? row.reps);
		const isValid = nextWeight > 0 && nextReps > 0;
		const weightChanged = nextWeight !== row.savedValues.weight;
		const repsChanged = nextReps !== row.savedValues.reps;

		if (!isValid || (!weightChanged && !repsChanged)) {
			clearEdit(row.id);
			return;
		}

		enqueue(async () => {
			try {
				if (weightChanged && row.groupSize > 1) {
					// The set leaves its weight group, so it moves to the end of the list.
					await removeSavedSet(row);
					await appendSet({ weight: nextWeight, reps: nextReps }, (savedCount) => {
						setSavedTypes((prev) => {
							const next = withLength(prev, savedCount + 1);
							const [type] = next.splice(row.savedIndex, 1);
							return [...next, type];
						});
					});
					return;
				}

				if (repsChanged) {
					await request(`${baseUrl}/weights/${row.weightId}/sets/${row.repIndex}`, 'PUT', { reps: nextReps });
					commitWeights((current) =>
						current.map((group) =>
							group._id === row.weightId
								? { ...group, sets: group.sets.map((reps, index) => (index === row.repIndex ? nextReps : reps)) }
								: group
						)
					);
				}
				if (weightChanged) {
					await request(`${baseUrl}/weights/${row.weightId}`, 'PUT', { weight: nextWeight });
					commitWeights((current) =>
						current.map((group) => (group._id === row.weightId ? { ...group, weight: nextWeight } : group))
					);
				}
			} finally {
				clearEdit(row.id);
			}
		});
	};

	const onUpdateSet = (id, patch) => {
		const row = findRow(id);
		if (!row) return;

		if (row.kind === 'draft') {
			setDrafts((prev) => prev.map((draft) => (draft.id === id ? { ...draft, ...patch, invalid: false } : draft)));
		} else {
			setEdits((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
		}
	};

	const onCommitSet = (id) => {
		const row = findRow(id);
		if (row?.kind === 'saved' && editsRef.current[id]) commitSavedEdit(row, editsRef.current[id]);
	};

	const onToggleComplete = (id) => {
		const row = findRow(id);
		if (!row) return;

		if (row.kind === 'saved') uncompleteSaved(row);
		else if (!row.pending) completeDraft(row);
	};

	const onChangeSetType = (id, type) => {
		const row = findRow(id);
		if (!row) return;

		if (row.kind === 'draft') {
			setDrafts((prev) => prev.map((draft) => (draft.id === id ? { ...draft, type } : draft)));
		} else {
			setSavedTypes((prev) => {
				const next = withLength(prev, savedSets.length);
				next[row.savedIndex] = type;
				return next;
			});
		}
	};

	const onAddSet = () => {
		const last = rowsRef.current[rowsRef.current.length - 1];
		setDrafts((prev) => [...prev, createDraft({ weight: last?.weight ?? '', reps: last?.reps ?? '' })]);
	};

	const onRemoveSet = (id) => {
		const row = findRow(id);
		if (!row) return;

		if (row.kind === 'draft') {
			if (!row.pending) setDrafts((prev) => prev.filter((draft) => draft.id !== id));
			return;
		}
		if (savingRef.current > 0) return;

		enqueue(() =>
			removeSavedSet(row, () => {
				setSavedTypes((prev) => prev.filter((_, index) => index !== row.savedIndex));
				setEdits({});
			})
		);
	};

	const onCopyPrevious = (id) => {
		const row = findRow(id);
		if (!row?.previous) return;

		const patch = { weight: String(row.previous.weight), reps: String(row.previous.reps) };
		if (row.kind === 'draft') {
			setDrafts((prev) => prev.map((draft) => (draft.id === id ? { ...draft, ...patch, invalid: false } : draft)));
		} else {
			setEdits((prev) => ({ ...prev, [id]: patch }));
			commitSavedEdit(row, patch);
		}
	};

	return {
		sets: rows,
		onUpdateSet,
		onCommitSet,
		onToggleComplete,
		onChangeSetType,
		onAddSet,
		onRemoveSet,
		onCopyPrevious,
	};
}
