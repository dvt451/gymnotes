import React, { useContext, useState } from 'react';
import { createTemplatesStyles } from './TemplatesStyles';
import { GlobalContext } from '../../../../context/GlobalContext';
import { colors, createCommonStyle } from '../../../../styles/commonStyle';
import { getToken } from '../../../utils/getToken';
import Popup from '../../../widgets/Popup';
import {
	handleCreateExercise,
	findExactExerciseMatch,
	normalizeExerciseName,
} from '../../exerciseLibrary/handleCreateExercise';
import {
	DEFAULT_MUSCLE_GROUP,
	normalizeExerciseMuscleGroup,
} from '../../exerciseLibrary/muscleGroups';
import { createPopupStyle } from '../../../widgets/popupStyle';
import ButtonType from '../../../widgets/ButtonType';
import MuscleGroupSelect from '../../../widgets/MuscleGroupSelect';
import { FaDumbbell, FaPlus } from 'react-icons/fa';
import EditExerciseList from './EditTemplatePopup/EditExerciseList';

export default function CreateTemplatePopup({
	modalVisible,
	setModalVisible,
	newTemplateName,
	newTemplateExercises,
	setNewTemplateName,
	setNewTemplateExercises,
	newExerciseName,
	setNewExerciseName,
	userExercises,
	setTemplates,
	BASE_URL,
	trainingId,
	showNotificationMessage,
	addExistingExerciseToTemplate,
	isCreatingExercise,
	setIsCreatingExercise,
	exactMatch,
	filteredExistingExercises,
	modalError,
	setModalError,
	setUserExercises,
	addExerciseToTemplateList,
}) {
	const { mainColor } = useContext(GlobalContext);
	const commonStyle = createCommonStyle(mainColor);
	const templatesStyles = createTemplatesStyles(mainColor);
	const popupStyle = createPopupStyle(mainColor);
	const [selectedMuscleGroup, setSelectedMuscleGroup] = useState(DEFAULT_MUSCLE_GROUP);
	const errorStyle = {
		backgroundColor: colors.red,
		color: 'var(--app-text-color, #fff)',
		borderRadius: '8px',
		fontSize: '17px',
	};
	const normalizedInput = normalizeExerciseName(newExerciseName);
	const shouldCreateExercise = Boolean(normalizedInput) && !exactMatch;

	const closeModal = () => {
		setModalVisible(false);
		setSelectedMuscleGroup(DEFAULT_MUSCLE_GROUP);
		setModalError('');
		setNewExerciseName('');
	};
	const saveNewTemplate = async () => {
		if (!newTemplateName.trim()) {
			alert('Enter template name');
			return;
		}

		const newTemplate = {
			name: newTemplateName.trim(),
			exercises: newTemplateExercises.map((name) => ({ name })),
		};

		try {
			const token = await getToken();
			const res = await fetch(`${BASE_URL}/api/trainings/${trainingId}/templates`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify(newTemplate),
			});

			if (!res.ok) {
				const text = await res.text();
				console.error('Server error saving template:', res.status, text);
				showNotificationMessage(`Error saving template: ${text}`);
				return;
			}

			const saved = await res.json();
			setTemplates((prev) => [...prev, saved]);
			setModalVisible(false);
			setNewTemplateName('');
			setNewTemplateExercises([]);
			setNewExerciseName('');
			setSelectedMuscleGroup(DEFAULT_MUSCLE_GROUP);
			showNotificationMessage('Template saved successfully');
		} catch (err) {
			console.error('Error saving template:', err);
			showNotificationMessage(`Error: ${err.message}`);
		}
	};

	const addExerciseFromInput = async (mode) => {
		if (!normalizedInput || isCreatingExercise) return;

		setIsCreatingExercise(true);
		setModalError('');

		try {
			const existing = findExactExerciseMatch(userExercises, normalizedInput);
			if (existing) {
				addExerciseToTemplateList(existing.name || normalizedInput, mode);
				setNewExerciseName('');
				setSelectedMuscleGroup(DEFAULT_MUSCLE_GROUP);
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

			addExerciseToTemplateList(matchedExercise?.name || normalizedInput, mode);
			setNewExerciseName('');
			setSelectedMuscleGroup(DEFAULT_MUSCLE_GROUP);
		} finally {
			setIsCreatingExercise(false);
		}
	};

	const moveExerciseInNewTemplate = (index, direction) => {
		setNewTemplateExercises((prev) => {
			const next = [...prev];
			const newIndex = index + direction;
			if (newIndex < 0 || newIndex >= next.length) return prev;
			[next[index], next[newIndex]] = [next[newIndex], next[index]];
			return next;
		});
	};

	const addExerciseToNewTemplate = async () => {
		await addExerciseFromInput('new');
	};

	return (
		<Popup
			isOpen={modalVisible}
			onClose={closeModal}
			ariaLabel="Create exercise template"
			contentStyle={{ ...commonStyle.popupContent, ...templatesStyles.modalContent }}
			contentLayerStyle={{ ...templatesStyles.modalContentLayer, ...commonStyle.popupContentLayer }}
			containerStyle={{ ...commonStyle.popupContentContainer, ...templatesStyles.modalContentContainer }}
		>
			<div style={templatesStyles.modalHeader}>
				<span style={templatesStyles.modalHeaderIcon}><FaDumbbell aria-hidden="true" /></span>
				<div style={templatesStyles.modalHeaderCopy}>
					<span style={templatesStyles.modalEyebrow}>Create a template</span>
					<h2 style={templatesStyles.modalTitle}>New Template</h2>
					<p style={templatesStyles.modalDescription}>Name your workout and choose its exercises.</p>
				</div>
			</div>

			<div style={templatesStyles.modalForm}>
				<label style={templatesStyles.modalField}>
					<span style={templatesStyles.modalFieldLabel}>Template name</span>
					<input
						type="text"
						placeholder="e.g. Upper body"
						value={newTemplateName}
						onChange={(e) => setNewTemplateName(e.target.value)}
						style={popupStyle.popupInput}
					/>
				</label>

				<div style={templatesStyles.modalField}>
					<span style={templatesStyles.modalFieldLabel}>Add an exercise</span>
					<div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
					<input
						type="text"
						aria-label="Search or enter an exercise"
						placeholder="Search or enter an exercise"
						value={newExerciseName}
						onChange={(e) => setNewExerciseName(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter') {
								e.preventDefault();
								addExerciseToNewTemplate();
							}
						}}
						style={{ ...popupStyle.popupInput, flex: '1 1 180px', width: 'auto' }}
					/>
					<ButtonType
						addStyle={{
							width: 'auto',
							minHeight: '46px',
							flex: '1 1 140px',
							borderRadius: '12px',
							fontWeight: 700,
							whiteSpace: 'nowrap',
						}}
						buttonType={7}
						functionOnClick={addExerciseToNewTemplate}
					>
						{shouldCreateExercise ? 'Create Exercise' : <><FaPlus aria-hidden="true" /> Add Exercise</>}
					</ButtonType>
					</div>
				</div>

				{shouldCreateExercise && (
					<label style={templatesStyles.modalField}>
						<span style={templatesStyles.modalFieldLabel}>Muscle group</span>
						<MuscleGroupSelect
							style={popupStyle.popupInput}
							value={selectedMuscleGroup}
							onChange={setSelectedMuscleGroup}
							disabled={isCreatingExercise}
						/>
					</label>
				)}

				{exactMatch && (
					<p style={{ ...errorStyle, margin: '0 0 12px 0', padding: '10px' }}>
						Exercise already exists: {exactMatch.name}
					</p>
				)}

				{modalError && (
					<p style={{ ...errorStyle, margin: '0 0 12px 0', padding: '10px' }}>
						{modalError}
					</p>
				)}

				<section style={templatesStyles.modalSection}>
					<div style={templatesStyles.modalSectionHeader}>
						<h3 style={templatesStyles.modalSectionTitle}>Exercise library</h3>
						<span style={templatesStyles.modalSectionCount}>
							{filteredExistingExercises.length} available
						</span>
					</div>
					{filteredExistingExercises.length > 0 ? (
						<div style={templatesStyles.modalLibraryList}>
							{filteredExistingExercises.map((item) => (
							<button
								key={item._id || item.id || item.name}
								type="button"
								aria-label={`Add ${item.name} to template`}
								onClick={() => {
									setSelectedMuscleGroup(
										normalizeExerciseMuscleGroup(item.muscleGroup)
									);
									addExistingExerciseToTemplate(item, 'new');
								}}
								style={templatesStyles.modalLibraryButton}
							>
								<FaPlus style={templatesStyles.modalLibraryButtonIcon} aria-hidden="true" />
								<span>{item.name}</span>
							</button>
							))}
						</div>
					) : (
						<p style={templatesStyles.modalEmptyState}>
							{userExercises.length === 0 ? 'Your exercise library is empty.' : 'No exercises match your search.'}
						</p>
					)}
				</section>

				<EditExerciseList
					editingExercises={newTemplateExercises}
					removeExerciseFromEditing={(exercise) =>
						setNewTemplateExercises((current) => current.filter((item) => item !== exercise))
					}
					moveExerciseInEditingList={moveExerciseInNewTemplate}
					title="Exercises in this template"
				/>
			</div>
			<div style={templatesStyles.modalButtonsHorizontal}>
				<button
					type="button"
					style={{ ...commonStyle.popupCancelButton, ...templatesStyles.modalActionButton }}
					onClick={closeModal}
				>
					Cancel
				</button>
				<button
					type="button"
					style={{ ...commonStyle.popupCreateButton, ...templatesStyles.modalActionButton }}
					onClick={saveNewTemplate}
				>
					Save
				</button>
			</div>
		</Popup >
	);
}
