import React, { useCallback, useContext, useEffect, useState } from 'react';
import Popup from '../../widgets/Popup';
import { GlobalContext } from '../../../context/GlobalContext';
import { createCommonStyle } from '../../../styles/commonStyle';
import {
	handleCreateExercise,
	filterExercisesByName,
	findExactExerciseMatch,
	normalizeExerciseName,
} from '../exerciseLibrary/handleCreateExercise';
import {
	DEFAULT_MUSCLE_GROUP,
	normalizeExerciseMuscleGroup,
} from '../exerciseLibrary/muscleGroups';
import { createPopupStyle } from '../../widgets/popupStyle';
import axios from 'axios';
import { getToken } from '../../../components/utils/getToken';
import MuscleGroupSelect from '../../widgets/MuscleGroupSelect';
import InlineSpinner from '../../widgets/InlineSpinner';

const normalizeExercisePayload = (ex) => ({
	...ex,
	id: ex._id?.toString() || ex.id || `${Date.now()}_${Math.random().toString(36).slice(2)}`,
	comment: typeof ex.comment === 'string' ? ex.comment : '',
	weights: (ex.weights || []).map((w, weightIndex) => ({
		...w,
		id: w._id?.toString() || w.id || `weight_${weightIndex}_${Date.now()}`,
		sets: (w.sets || []).map((s, setIndex) => {
			if (s && typeof s === 'object') {
				return {
					...s,
					id: s._id?.toString() || s.id || `set_${setIndex}_${Date.now()}`,
				};
			}

			return {
				_id: `set_${setIndex}`,
				id: `set_${setIndex}_${Date.now()}`,
				reps: Number(s) || 0,
			};
		}),
	})),
});

export default function AddExercisePopup({
	userExercises,
	BASE_URL,
	trainingId,
	date,
	exercises,
	setExercises,
	modalVisible,
	setModalVisible,
	modalError,
	setModalError,
	setUserExercises,
}) {
	const [newExerciseName, setNewExerciseName] = useState('');
	const [selectedMuscleGroup, setSelectedMuscleGroup] = useState(DEFAULT_MUSCLE_GROUP);
	const [isCreatingExercise, setIsCreatingExercise] = useState(false);
	const [isLoadingLibrary, setIsLoadingLibrary] = useState(true);
	const [libraryError, setLibraryError] = useState('');

	const { mainColor } = useContext(GlobalContext);
	const popupStyle = createPopupStyle(mainColor);
	const commonStyle = createCommonStyle(mainColor);

	const mergeExerciseToDayList = (exercisePayload) => {
		const normalized = normalizeExercisePayload(exercisePayload);

		setExercises((prev) => {
			const existingIndex = prev.findIndex(
				(item) => String(item._id || item.id) === String(normalized._id || normalized.id)
			);

			if (existingIndex >= 0) {
				const next = [...prev];
				next[existingIndex] = normalized;
				return next;
			}

			return [...prev, normalized];
		});
	};

	const closeModal = (force = false) => {
		if (isCreatingExercise && force !== true) return;
		setModalVisible(false);
		setNewExerciseName('');
		setSelectedMuscleGroup(DEFAULT_MUSCLE_GROUP);
		setModalError('');
	};

	const isExerciseAlreadyInDay = ({ name, exerciseUserLibraryId }) => {
		const normalizedName = normalizeExerciseName(name).toLowerCase();
		const normalizedLibraryId = exerciseUserLibraryId ? String(exerciseUserLibraryId) : '';

		return exercises.some((item) => {
			const itemLibraryId = item.exerciseUserLibraryId ? String(item.exerciseUserLibraryId) : '';
			if (normalizedLibraryId && itemLibraryId && normalizedLibraryId === itemLibraryId) {
				return true;
			}

			const itemName = normalizeExerciseName(item?.name || '').toLowerCase();
			return Boolean(normalizedName && itemName && itemName === normalizedName);
		});
	};

	const addExerciseToCurrentDay = async ({ name, exerciseUserLibraryId }) => {
		if (isExerciseAlreadyInDay({ name, exerciseUserLibraryId })) {
			return { success: false, message: 'Exercise is already in the list' };
		}

		try {
			const token = await getToken();
			const payload = {
				name,
				...(exerciseUserLibraryId ? { exerciseUserLibraryId } : {}),
			};

			const response = await axios.post(
				`${BASE_URL}/api/trainings/${trainingId}/dates/${date}/exercises`,
				payload,
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
			);

			mergeExerciseToDayList(response.data);
			return { success: true };
		} catch (err) {
			const message =
				err?.response?.data?.message ||
				err.message ||
				'Failed to add exercise to the day';
			return { success: false, message };
		}
	};

	const createExerciseFromModal = async () => {
		const normalizedInput = normalizeExerciseName(newExerciseName);
		if (!normalizedInput) return;

		setIsCreatingExercise(true);
		setModalError('');

		try {
			if (isExerciseAlreadyInDay({ name: normalizedInput })) {
				setModalError('Exercise is already in the list');
				return;
			}

			const createResult = await handleCreateExercise({
				BASE_URL,
				exerciseName: normalizedInput,
				existingExercises: userExercises,
				muscleGroup: selectedMuscleGroup,
			});

			if (!createResult.success) {
				setModalError(createResult.message || 'Failed to create exercise');
				return;
			}

			const matchedExercise =
				createResult.exercise || findExactExerciseMatch(userExercises, normalizedInput);

			if (createResult.exercise) {
				setUserExercises((prev) => {
					const existsById = prev.some(
						(item) =>
							String(item._id || item.id) ===
							String(createResult.exercise._id || createResult.exercise.id)
					);
					if (existsById) return prev;

					return [...prev, createResult.exercise].sort((a, b) =>
						(a.name || '').localeCompare(b.name || '')
					);
				});
			}

			const addResult = await addExerciseToCurrentDay({
				name: matchedExercise?.name || normalizedInput,
				exerciseUserLibraryId: matchedExercise?._id,
			});

			if (!addResult.success) {
				setModalError(addResult.message || 'Failed to add exercise to the day');
				return;
			}

			closeModal(true);
		} catch (err) {
			setModalError(err.message || 'Failed to create exercise');
		} finally {
			setIsCreatingExercise(false);
		}
	};

	const addExistingExerciseFromModal = async (exercise) => {
		if (!exercise || isCreatingExercise) return;

		setIsCreatingExercise(true);
		setModalError('');
		try {
			if (
				isExerciseAlreadyInDay({
					name: exercise.name,
					exerciseUserLibraryId: exercise._id || exercise.id,
				})
			) {
				setModalError('Exercise is already in the list');
				return;
			}

			const addResult = await addExerciseToCurrentDay({
				name: exercise.name,
				exerciseUserLibraryId: exercise._id || exercise.id,
			});

			if (!addResult.success) {
				setModalError(addResult.message || 'Failed to add exercise to the day');
				return;
			}

			closeModal(true);
		} finally {
			setIsCreatingExercise(false);
		}
	};

	const loadUserLibrary = useCallback(async () => {
		setIsLoadingLibrary(true);
		setLibraryError('');

		try {
			const token = getToken();
			if (!token) throw new Error('You must be signed in to load your exercise library.');

			const response = await fetch(`${BASE_URL}/api/exercise-library`, {
				headers: { Authorization: `Bearer ${token}` },
			});
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data?.message || 'Failed to load your exercise library.');
			}

			setUserExercises(Array.isArray(data.userExercises) ? data.userExercises : []);
		} catch (err) {
			console.error('Error loading exercise library:', err);
			setLibraryError(err.message || 'Failed to load your exercise library.');
		} finally {
			setIsLoadingLibrary(false);
		}
	}, [BASE_URL, setUserExercises]);

	useEffect(() => {
		loadUserLibrary();
	}, [loadUserLibrary]);

	const filteredExistingExercises = filterExercisesByName(userExercises, newExerciseName);
	const exactMatch = findExactExerciseMatch(userExercises, newExerciseName);
	const normalizedInput = normalizeExerciseName(newExerciseName);
	const shouldCreateExercise = Boolean(normalizedInput) && !exactMatch;
	const exactMatchAlreadyInDay = exactMatch && isExerciseAlreadyInDay({
		name: exactMatch.name,
		exerciseUserLibraryId: exactMatch._id || exactMatch.id,
	});

	const handleSubmit = (event) => {
		event.preventDefault();
		if (!normalizedInput || isCreatingExercise || isLoadingLibrary) return;

		if (exactMatch) {
			if (exactMatchAlreadyInDay) {
				setModalError('Exercise is already in this workout.');
				return;
			}
			addExistingExerciseFromModal(exactMatch);
			return;
		}

		createExerciseFromModal();
	};

	return (
		<Popup
			isOpen={modalVisible}
			onClose={closeModal}
			closeDisabled={isCreatingExercise}
			ariaLabel="Add an exercise"
		>
			<h2 style={popupStyle.title}>Add an exercise</h2>
			<p style={{ margin: '-6px 0 2px', color: '#9aa5b2', fontSize: '17px', lineHeight: 1.45 }}>
				Choose an exercise from your library or create a new one for this workout.
			</p>

			<form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
				<label htmlFor="new-exercise-name" style={{ display: 'flex', flexDirection: 'column', gap: '7px', color: '#c7d1db', fontSize: '16px', fontWeight: 600 }}>
					Exercise name
					<input
						id="new-exercise-name"
						type="text"
						style={popupStyle.popupInput}
						placeholder="e.g. Chest press"
						value={newExerciseName}
						onChange={(event) => {
							setModalError('');
							setNewExerciseName(event.target.value);
						}}
						autoFocus
						autoComplete="off"
						disabled={isCreatingExercise}
					/>
				</label>

				{shouldCreateExercise && (
					<label style={{ display: 'flex', flexDirection: 'column', gap: '7px', color: '#c7d1db', fontSize: '16px', fontWeight: 600 }}>
						Muscle group
						<MuscleGroupSelect
							style={popupStyle.popupInput}
							value={selectedMuscleGroup}
							onChange={setSelectedMuscleGroup}
							disabled={isCreatingExercise}
						/>
					</label>
				)}

				{exactMatch && (
					<p role="status" style={{ margin: 0, color: exactMatchAlreadyInDay ? '#ffb2b2' : '#9aa5b2', fontSize: '16px' }}>
						{exactMatchAlreadyInDay
							? 'This exercise is already in the workout.'
							: `Already in your library: ${exactMatch.name}. Add it to this workout.`}
					</p>
				)}

				{modalError && (
					<p role="alert" style={{ margin: 0, color: '#ff9b9b', fontSize: '16px', lineHeight: 1.4 }}>
						{modalError}
					</p>
				)}

				<section style={popupStyle.popupLibraryBlock} aria-label="Exercise library">
					<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
						<h3 style={{ ...popupStyle.title, fontSize: '18px' }}>Your library</h3>
						<span style={{ color: '#7b849c', fontSize: '15px' }}>
							{isLoadingLibrary ? 'Loading' : filteredExistingExercises.length}
						</span>
					</div>

					{isLoadingLibrary ? (
						<div role="status" style={{ display: 'flex', alignItems: 'center', gap: '9px', padding: '14px 0', color: '#9aa5b2', fontSize: '16px' }}>
							<InlineSpinner size={16} thickness={2} color={mainColor || '#92E33C'} />
							Loading your exercise library…
						</div>
					) : libraryError ? (
						<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', paddingTop: '10px' }}>
							<p role="alert" style={{ margin: 0, color: '#ff9b9b', fontSize: '16px' }}>{libraryError}</p>
							<button type="button" onClick={loadUserLibrary} style={popupStyle.libraryRetryButton}>
								Retry
							</button>
						</div>
					) : userExercises.length === 0 ? (
						<p style={{ margin: '10px 0 0', color: '#9aa5b2', fontSize: '16px' }}>
							Your library is empty. Create an exercise to get started.
						</p>
					) : filteredExistingExercises.length === 0 ? (
						<p style={{ margin: '10px 0 0', color: '#9aa5b2', fontSize: '16px' }}>
							No matching exercises. You can create “{normalizedInput}”.
						</p>
					) : (
						<div style={popupStyle.libraryList}>
							{filteredExistingExercises.map((item) => {
								const alreadyInDay = isExerciseAlreadyInDay({
									name: item.name,
									exerciseUserLibraryId: item._id || item.id,
								});

								return (
									<button
										key={item._id || item.id || item.name}
										type="button"
										onClick={() => addExistingExerciseFromModal(item)}
										disabled={isCreatingExercise || alreadyInDay}
										style={{
											...popupStyle.libraryItem,
											opacity: alreadyInDay ? 0.6 : 1,
											cursor: alreadyInDay ? 'default' : 'pointer',
										}}
									>
										<span style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 }}>
											<span>{item.name}</span>
											<span style={{ color: '#7b849c', fontSize: '14px', fontWeight: 400 }}>
												{normalizeExerciseMuscleGroup(item.muscleGroup)}
											</span>
										</span>
										<span style={{ flexShrink: 0, color: alreadyInDay ? '#7b849c' : mainColor || '#92E33C', fontSize: '15px' }}>
											{alreadyInDay ? 'Added' : '+ Add'}
										</span>
									</button>
								);
							})}
						</div>
					)}
				</section>

				<div style={commonStyle.popupButtons}>
					<button
						type="submit"
						style={commonStyle.popupCreateButton}
						disabled={!normalizedInput || isCreatingExercise || isLoadingLibrary || Boolean(exactMatchAlreadyInDay)}
					>
						{isCreatingExercise
							? 'Adding…'
							: exactMatch
								? 'Add to workout'
								: 'Create exercise'}
					</button>
					<button
						type="button"
						style={commonStyle.popupCancelButton}
						onClick={closeModal}
						disabled={isCreatingExercise}
					>
						Cancel
					</button>
				</div>
			</form>
		</Popup>
	);
}
