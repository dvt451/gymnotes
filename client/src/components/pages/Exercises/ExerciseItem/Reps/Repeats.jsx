import React, { useCallback, useContext, useState, useRef, useEffect } from 'react';
import { createExercisesStyles } from '../../ExersicesStyles';
import { colors, toRem } from '../../../../../styles/commonStyle';
import { getToken } from '../../../../utils/getToken';
import { GlobalContext } from '../../../../../context/GlobalContext';
import InlineSpinner from '../../../../widgets/InlineSpinner';

export default function Repeats({
	BASE_URL,
	editState,
	isExpanded,
	trainingId,
	date,
	item: exercise,
	w: weight,
	setExercises,
	editingSetIndex,
	setEditingSetIndex,
	showAddInput = false,
	isWeightPending = false,
	setShowAddInput = () => { },
	repsInput = '',
	setRepsInput = () => { },
	handleAddRepSubmit = async () => { },
	handleCancelAdd = () => { },
	isAddingRep = false,
}) {
	const [editingRepsValue, setEditingRepsValue] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);

	// Refs для отслеживания кликов вне элементов
	const addInputRef = useRef(null);
	const editInputRefs = useRef({});

	const { mainColor } = useContext(GlobalContext);
	const styles = createExercisesStyles(mainColor);

	// Закрываем добавление при клике вне его области
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (showAddInput && addInputRef.current && !addInputRef.current.contains(event.target)) {
				handleCancelAdd();
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [showAddInput, handleCancelAdd]);

	const getRepsValue = (setValue) => {
		if (setValue && typeof setValue === 'object') {
			const repsValue = Number(setValue.reps);
			return Number.isFinite(repsValue) ? repsValue : 0;
		}
		const repsValue = Number(setValue);
		return Number.isFinite(repsValue) ? repsValue : 0;
	};

	const startEditing = (setValue, index) => {
		if (!editState || !isExpanded) return;
		// Закрываем добавление если открыто
		if (showAddInput) {
			setShowAddInput(false);
			setRepsInput('');
		}
		setEditingSetIndex(index);
		setEditingRepsValue(getRepsValue(setValue).toString());
	};

	const cancelEditing = () => {
		setEditingSetIndex(null);
		setEditingRepsValue('');
	};

	const handleDeleteSet = useCallback(async (index) => {
		if (index === undefined) return;
		setIsSubmitting(true);

		try {
			const token = await getToken();
			const url = `${BASE_URL}/api/trainings/${trainingId}/dates/${date}/exercises/${exercise._id}/weights/${weight._id}/sets/${index}`;

			const res = await fetch(url, {
				method: 'DELETE',
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});

			if (!res.ok) {
				const data = await res.json();
				throw new Error(data.message || 'Не удалось удалить подход');
			}

			setExercises(prevExercises =>
				prevExercises.map(ex => {
					if (ex._id === exercise._id) {
						return {
							...ex,
							weights: ex.weights.map(wt => {
								if (wt._id === weight._id) {
									return {
										...wt,
										sets: wt.sets.filter((_, idx) => idx !== index),
									};
								}
								return wt;
							}),
						};
					}
					return ex;
				})
			);

			setEditingSetIndex(null);
			setEditingRepsValue('');
		} catch (err) {
			console.error('Ошибка при удалении подхода:', err);
			alert(`Ошибка: ${err.message}`);
		} finally {
			setIsSubmitting(false);
		}
	}, [BASE_URL, date, exercise._id, setEditingRepsValue, setEditingSetIndex, setExercises, setIsSubmitting, trainingId, weight._id]);

	const handleSaveSet = useCallback(async (index) => {
		if (!editingRepsValue.trim()) return;

		const reps = parseInt(editingRepsValue, 10);

		if (reps === 0) {
			await handleDeleteSet(index);
			return;
		}

		if (isNaN(reps) || reps < 0) {
			alert('Введите корректное число повторений');
			return;
		}

		setIsSubmitting(true);
		let previousExercises;

		setExercises(prevExercises => {
			previousExercises = prevExercises;
			return prevExercises.map(ex => {
				if (ex._id !== exercise._id) return ex;
				return {
					...ex,
					weights: ex.weights.map(wt => {
						if (wt._id !== weight._id) return wt;
						return {
							...wt,
							sets: wt.sets.map((s, idx) => idx === index
								? ((s && typeof s === 'object') ? { ...s, reps } : reps)
								: s),
						}
					}),
				};
			});
		});
		setEditingSetIndex(null);
		setEditingRepsValue('');

		try {
			const token = await getToken();
			const url = `${BASE_URL}/api/trainings/${trainingId}/dates/${date}/exercises/${exercise._id}/weights/${weight._id}/sets/${index}`;

			const res = await fetch(url, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({ reps }),
			});

			if (!res.ok) {
				const data = await res.json();
				throw new Error(data.message || `Ошибка ${res.status}: не удалось изменить подход`);
			}

		} catch (err) {
			setExercises(previousExercises);
			console.error('Ошибка при изменении подхода:', err);
			alert(`Ошибка: ${err.message}`);
		} finally {
			setIsSubmitting(false);
		}
	}, [BASE_URL, date, editingRepsValue, exercise._id, handleDeleteSet, setEditingRepsValue, setEditingSetIndex, setExercises, setIsSubmitting, trainingId, weight._id]);

	useEffect(() => {
		const handleClickOutside = (event) => {
			if (
				editingSetIndex !== null &&
				editInputRefs.current[editingSetIndex] &&
				!editInputRefs.current[editingSetIndex].contains(event.target)
			) {
				handleSaveSet(editingSetIndex);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [editingSetIndex, handleSaveSet]);

	const handleEditKeyPress = (e, index) => {
		if (e.key === 'Enter') {
			handleSaveSet(index);
		}
		if (e.key === 'Escape') {
			cancelEditing();
		}
	};



	const handleAddSubmit = async () => {
		if (!repsInput.trim()) return;
		await handleAddRepSubmit();
	};

	return (
		<>
			<div style={{
				display: 'flex',
				alignItems: 'center',
				gap: '10px',
				width: '100%',
			}}>
				{/* Список существующих подходов */}
				<div style={{
					...styles.repsContainer,
				}}>
					<div style={{
						...styles.repsContainerRow,
					}}>
						{weight.sets.map((setValue, index) => (
							<div
								key={index}
								style={{
									...styles.setTile,
									backgroundColor: editState && isExpanded ? colors.orange : undefined,
									cursor: editState && isExpanded ? 'pointer' : 'default',
								}}
								ref={el => editInputRefs.current[index] = el}
							>
								{editingSetIndex === index ? (
									<input
										type="text"
										inputMode="numeric"
										value={editingRepsValue}
										onChange={(e) => setEditingRepsValue(e.target.value)}
										onKeyDown={(e) => handleEditKeyPress(e, index)}
										onBlur={() => handleSaveSet(index)}
										style={{
											width: '100%',
											height: '100%',
											padding: '4px',
											borderRadius: '12px',
											border: `1px solid ${mainColor}`,
											textAlign: 'center',
											fontSize: '17px',
											backgroundColor: colors.control,
											color: colors.text,
											boxSizing: 'border-box',
										}}
										autoFocus
										disabled={isSubmitting}
									/>
								) : (
									<button
										type="button"
										onClick={() => startEditing(setValue, index)}
										title={editState && isExpanded ? "Нажмите для редактирования\nВведите 0 для удаления" : ""}
										style={{
											width: '100%',
											height: '100%',
											display: 'flex',
											alignItems: 'center',
											justifyContent: 'center',
											background: 'transparent',
										}}
									>
										<span style={{
											...styles.setText,
											color: editState && isExpanded
												? colors.orangeText
												: 'var(--app-exercise-item-text-color, #ffffff)',
											fontWeight: '700',
										}}>
											{getRepsValue(setValue)}
										</span>
									</button>

								)}
							</div>
						))}

						{!editState && isExpanded && !showAddInput && (
							<button
								type="button"
								onClick={() => {
									setRepsInput('');
									setShowAddInput(true);
								}}
								style={{
									...styles.addSetBtn,
									opacity: isWeightPending || isAddingRep ? 0.6 : 1,
									cursor: isWeightPending || isAddingRep ? 'not-allowed' : 'pointer',
								}}
								disabled={isWeightPending || isAddingRep}
								aria-label="Add set"
								title={isWeightPending ? 'Saving weight...' : 'Add set'}
							>
								{isWeightPending || isAddingRep
									? <InlineSpinner size={16} thickness={2} color={mainColor || colors.green} />
									: '+'}
							</button>
						)}

						{!editState && isExpanded && showAddInput && (<div ref={addInputRef} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
							<input
								type="text"
								inputMode="decimal"
								pattern="[0-9]*\.?[0-9]*"
								value={repsInput}
								onChange={(e) => setRepsInput(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === 'Enter') {
										e.preventDefault();
										if (showAddInput && !isAddingRep && repsInput.trim()) {
											handleAddSubmit();
										}
									}
									if (e.key === 'Escape') {
										e.preventDefault();
										handleCancelAdd();
									}
								}}
								onBlur={() => {
									// Закрываем инпут при потере фокуса (когда нажали Done на мобильной клавиатуре)
									if (showAddInput && !isAddingRep) {
										setRepsInput('');
										handleAddSubmit();
									}
								}}
								style={{
									backgroundColor: 'transparent',
									border: toRem(1) + ' solid ' + (mainColor || colors.green),
									padding: '4px',
									borderRadius: '12px',
									fontSize: '16px',
									width: '44px',
									height: '44px',
									textAlign: 'center',
									color: 'var(--app-exercise-item-text-color, #ffffff)',
									boxSizing: 'border-box',
								}}
								autoFocus
								min="1"
								disabled={isAddingRep}
								enterKeyHint="done"
							/>
						</div>
						)}
					</div>
				</div>
			</div >
		</>
	);
}
