import React, { useContext, useState } from 'react';
import { createExercisesStyles } from '../ExersicesStyles';
import Weights from './Weights/Weights';
import ExerciseSetTable from './SetTable/ExerciseSetTable';
import { ExerciseActionPills } from './ExerciseActionPills';
import { useRestSeconds } from './restSettings';
import useExerciseSets from './SetTable/useExerciseSets';
import DeleteExerciseItem from './DeleteExerciseItem';
import Popup from '../../../widgets/Popup';
import { GlobalContext } from '../../../../context/GlobalContext';
import { createCommonStyle } from '../../../../styles/commonStyle';
import { getToken } from '../../../utils/getToken';
import { FaPen } from 'react-icons/fa';
import { createPopupStyle } from '../../../widgets/popupStyle';
import MuscleGroupSelect from '../../../widgets/MuscleGroupSelect';
import { normalizeExerciseMuscleGroup } from '../../exerciseLibrary/muscleGroups';
import ExerciseItemMove from './ExerciseItemMove';
import ExerciseCurrentCommentSection from './ExerciseCurrentCommentSection';
import PreviousData from './PreviousData';
import ExerciseHistoryModal from './ExerciseHistoryModal';
import { FaHistory } from 'react-icons/fa';

export default function ExerciseItem({
	item,
	setExercises,
	date,
	trainingId,
	BASE_URL,
	setIsCommentEditingId,
	isCommentEditingId,
	editState,
	isReordering = false,
	index = 0,
	exercisesCount = 0,
	moveExerciseInList = () => { },
	isSavingOrder = false,
	isPreviousHistoryLoading = false,
	prevHistoryEntries = [],
	prevWeights = [],
	prevComment = '',
	previousDate = '',
}) {
	const { mainColor } = useContext(GlobalContext);
	const styles = createExercisesStyles(mainColor);
	const commonStyle = createCommonStyle(mainColor);
	const [showRenamePopup, setShowRenamePopup] = useState(false);
	const [renameValue, setRenameValue] = useState(item.name || '');
	const [renameMuscleGroup, setRenameMuscleGroup] = useState(
		normalizeExerciseMuscleGroup(item.muscleGroup)
	);
	const [renameError, setRenameError] = useState('');
	const [isRenaming, setIsRenaming] = useState(false);
	const [showHistory, setShowHistory] = useState(false);
	const popupStyle = createPopupStyle(mainColor);
	const [restSeconds, setRestSeconds] = useRestSeconds(item.exerciseUserLibraryId || item._id);
	const setTable = useExerciseSets({
		item,
		setExercises,
		date,
		trainingId,
		BASE_URL,
		prevHistoryEntries,
		prevWeights,
		restSeconds,
	});

	// Exercises are always open; there is no collapse/expand toggle.
	const isExpanded = true;

	const openRenamePopup = (e) => {
		e.stopPropagation();
		setRenameValue(item.name || '');
		setRenameMuscleGroup(normalizeExerciseMuscleGroup(item.muscleGroup));
		setRenameError('');
		setShowRenamePopup(true);
	};

	const closeRenamePopup = () => {
		setShowRenamePopup(false);
		setRenameMuscleGroup(normalizeExerciseMuscleGroup(item.muscleGroup));
		setRenameError('');
	};

	const submitRename = async () => {
		const nextName = (renameValue || '').trim();
		if (!nextName) return;

		setIsRenaming(true);
		setRenameError('');

		try {
			const token = await getToken();
			const url = `${BASE_URL}/api/trainings/${trainingId}/dates/${date}/exercises/${item._id}`;
			const response = await fetch(url, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					name: nextName,
					muscleGroup: renameMuscleGroup,
				}),
			});

			const data = (response.headers.get('content-type') || '').includes('application/json')
				? await response.json()
				: {};

			if (!response.ok) {
				setRenameError(data?.message || 'Не удалось переименовать упражнение');
				return;
			}

			setExercises((prev) =>
				prev.map((ex) =>
					String(ex._id || ex.id) === String(item._id || item.id)
						? { ...ex, ...data, name: data?.name || nextName }
						: ex
				)
			);
			setShowRenamePopup(false);
		} catch (err) {
			setRenameError(err.message || 'Не удалось переименовать упражнение');
		} finally {
			setIsRenaming(false);
		}
	};

	return (
		<div style={{ display: 'flex', gap: '10px', position: 'relative' }} >
			<div
				style={{ ...styles.exerciseBlock, width: '100%' }}
			>
				<div style={styles.exerciseHeader}>
					<span style={styles.exerciseNumber}>{index + 1}</span>
					<div style={styles.exerciseHeaderContent}>
						<div style={styles.exerciseHeaderTitleRow}>
							<div style={styles.exerciseTitle}>{item.name}</div>
							<div style={styles.exerciseHeaderActions}>
								{!isReordering && (
									<button
										type="button"
										onClick={openRenamePopup}
										style={styles.exerciseActionButton}
										aria-label={`Rename ${item.name}`}
										title="Rename exercise"
									>
										<FaPen aria-hidden="true" />
									</button>
								)}
								<button
									type="button"
									onClick={(event) => {
										event.stopPropagation();
										setShowHistory(true);
									}}
									style={{
										...styles.exerciseActionButton,
										...(!item.exerciseUserLibraryId && { opacity: 0.45, cursor: 'not-allowed' }),
									}}
									aria-label={`View ${item.name} history`}
									title="Exercise history"
									disabled={!item.exerciseUserLibraryId}
								>
									<FaHistory aria-hidden="true" />
								</button>
								{editState && isExpanded && !isReordering && (
									<DeleteExerciseItem
										item={item}
										setExercises={setExercises}
										date={date}
										trainingId={trainingId}
										BASE_URL={BASE_URL}
									/>
								)}
							</div>
						</div>
						{!isReordering && (
							<ExerciseActionPills
								restSeconds={restSeconds}
								onChangeRest={setRestSeconds}
								hasNote={Boolean((item.comment || '').trim())}
								onAddNote={() => setIsCommentEditingId(item._id)}
							/>
						)}
						<PreviousData
							item={item}
							setExercises={setExercises}
							date={date}
							trainingId={trainingId}
							BASE_URL={BASE_URL}
							isExpanded={isExpanded}
							isReordering={isReordering}
							prevHistoryEntries={prevHistoryEntries}
							prevWeights={prevWeights}
							prevComment={prevComment}
							previousDate={previousDate}
							isPreviousHistoryLoading={isPreviousHistoryLoading}
						/>
					</div>
				</div>

				{isExpanded && !isReordering ? (
					<div style={styles.settingsRow}>
						<ExerciseSetTable {...setTable} />
					</div>
				) : (
					<Weights
						editState={editState}
						item={item}
						setExercises={setExercises}
						date={date}
						trainingId={trainingId}
						BASE_URL={BASE_URL}
						isExpanded={false}
					/>
				)}
				<ExerciseCurrentCommentSection
					item={item}
					setExercises={setExercises}
					date={date}
					trainingId={trainingId}
					BASE_URL={BASE_URL}
					isExpanded={isExpanded}
					isReordering={isReordering}
					setIsCommentEditingId={setIsCommentEditingId}
					isCommentEditingId={isCommentEditingId}
				/>
				<Popup isOpen={showRenamePopup} onClose={closeRenamePopup}>
					<h2 style={popupStyle.title}>Rename Exercise</h2>
					<div style={popupStyle.popupBodyContent}>
						<input
							type="text"
							style={popupStyle.popupInput}
							value={renameValue}
							onChange={(e) => {
								setRenameError('');
								setRenameValue(e.target.value);
							}}
							placeholder="Новое название"
							autoFocus
						/>
						<MuscleGroupSelect
							style={popupStyle.popupInput}
							value={renameMuscleGroup}
							onChange={setRenameMuscleGroup}
							disabled={isRenaming}
						/>
					</div>
					{renameError && (
						<p style={{ ...styles.error, margin: 0, padding: '8px' }}>{renameError}</p>
					)}
					<div style={commonStyle.popupButtons}>
						<button
							type="button"
							style={commonStyle.popupCreateButton}
							onClick={submitRename}
							disabled={!renameValue.trim() || isRenaming}
						>
							{isRenaming ? 'Сохранение...' : 'Сохранить'}
						</button>
						<button
							type="button"
							style={commonStyle.popupCancelButton}
							onClick={closeRenamePopup}
							disabled={isRenaming}
						>
							Отмена
						</button>
					</div>
				</Popup>
				<ExerciseHistoryModal
					isOpen={showHistory}
					onClose={() => setShowHistory(false)}
					exerciseId={item.exerciseUserLibraryId}
					exerciseName={item.name}
					BASE_URL={BASE_URL}
				/>
			</div>
			{editState && isReordering && (
				<ExerciseItemMove
					index={index}
					exercisesCount={exercisesCount}
					moveExerciseInList={moveExerciseInList}
					disabled={isSavingOrder}
				/>
			)}
		</ div>
	);
}
