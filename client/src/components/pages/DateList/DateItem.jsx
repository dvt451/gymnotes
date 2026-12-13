import React, { useContext, useState } from 'react';
import { FaChevronRight } from 'react-icons/fa';
import { FiTrash2 } from 'react-icons/fi';
import DatePickerModal from './DatePickerModal';
import { colors, createCommonStyle } from '../../../styles/commonStyle';
import { GlobalContext } from '../../../context/GlobalContext';
import { createDateListStyles } from './DateListStyles';
import Popup from '../../widgets/Popup';

const parseLocalDate = (dateString) => {
	const [year, month, day] = String(dateString || '').split('-').map(Number);
	return year && month && day ? new Date(year, month - 1, day) : new Date();
};

const formatWorkoutDate = (dateString) => {
	const date = parseLocalDate(dateString);
	return {
		weekday: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date),
		shortDate: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date),
		isoDate: String(dateString || ''),
	};
};

export default function DateItem({
	item,
	today,
	onOpen,
	deleteDate,
	onUpdate,
	editState,
	requestDeleteDate,
	deletePopupOpen,
	setDeletePopupOpen,
	mainColor,
}) {
	const isToday = item.date === today;
	const [showEditPicker, setShowEditPicker] = useState(false);
	const [selectedDate, setSelectedDate] = useState(() => parseLocalDate(item.date));
	const [localError, setLocalError] = useState(null);
	const [deleteError, setDeleteError] = useState('');
	const [isDeleting, setIsDeleting] = useState(false);

	const context = useContext(GlobalContext);
	const resolvedMainColor = mainColor || context.mainColor;
	const commonStyle = createCommonStyle(resolvedMainColor);
	const styles = createDateListStyles(resolvedMainColor);

	const handleEdit = () => {
		setSelectedDate(parseLocalDate(item.date));
		setShowEditPicker(true);
		setLocalError(null);
	};

	const handleUpdate = async () => {
		const formatted = [
			selectedDate.getFullYear(),
			String(selectedDate.getMonth() + 1).padStart(2, '0'),
			String(selectedDate.getDate()).padStart(2, '0'),
		].join('-');
		try {
			await onUpdate(item._id, formatted);
			setShowEditPicker(false);
			setLocalError(null);
		} catch (err) {
			setLocalError(err.message);
		}
	};

	const handleCloseEditPicker = () => {
		setShowEditPicker(false);
		setLocalError(null);
	};

	const exerciseCount = Number(item.exerciseCount ?? item.exercises?.length ?? 0);
	const dateParts = formatWorkoutDate(item.date);
	const exerciseNames = Array.isArray(item.exerciseNames)
		? item.exerciseNames
		: Array.isArray(item.exercises)
			? item.exercises.map((exercise) => exercise.name).filter(Boolean)
			: [];
	const exercisePreview = exerciseNames.slice(0, 2).join(' • ');

	const handleDeleteClick = (event) => {
		event.stopPropagation();
		requestDeleteDate();
	};

	const handleClosePopup = () => {
		if (isDeleting) return;
		setDeleteError('');
		setDeletePopupOpen(false);
	};

	const handleConfirmDelete = async () => {
		setIsDeleting(true);
		setDeleteError('');
		try {
			await deleteDate();
		} catch (err) {
			setDeleteError(err.message || 'Could not delete this workout.');
		} finally {
			setIsDeleting(false);
		}
	};

	return (
		<>
			<div style={{ display: 'flex', alignItems: 'stretch' }}>
				<button
					type="button"
					style={{
						...styles.dateItem,
						...(isToday && styles.dateItemToday),
					}}
					onClick={() => (editState ? handleEdit() : onOpen(item.date))}
					aria-label={`${dateParts.weekday}, ${dateParts.shortDate}. ${exerciseCount} ${exerciseCount === 1 ? 'exercise' : 'exercises'}. ${exercisePreview}`}
				>
					<span style={styles.dateInfo}>
						<span style={styles.dateText}>
							<span>{dateParts.weekday}, {dateParts.shortDate}</span>
							<span style={styles.dateIso}>{dateParts.isoDate}</span>
						</span>
						<span style={styles.exercisePreview}>
							{exercisePreview || (exerciseCount > 0 ? `${exerciseCount} exercises logged` : 'No exercises yet')}
							{exerciseNames.length > 2 ? ` +${exerciseNames.length - 2} more` : ''}
						</span>
					</span>
					<span style={styles.exercisesCount}>
						{exerciseCount} {exerciseCount === 1 ? 'exercise' : 'exercises'}
					</span>
					<FaChevronRight aria-hidden="true" style={styles.chevron} />
				</button>

				{editState && (
					<button
						type="button"
						style={styles.deleteButton}
						onClick={handleDeleteClick}
						aria-label={`Delete workout on ${dateParts.shortDate}`}
						title="Delete workout"
					>
						<FiTrash2 aria-hidden="true" />
					</button>
				)}
			</div>

			<DatePickerModal
				visible={showEditPicker}
				selectedDate={selectedDate}
				onSelect={setSelectedDate}
				onClose={handleCloseEditPicker}
				onAdd={handleUpdate}
				error={localError}
				title="Change workout date"
				buttonText="Save date"
			/>

			<Popup
				isOpen={deletePopupOpen}
				onClose={handleClosePopup}
				closeDisabled={isDeleting}
				ariaLabel="Delete workout confirmation"
			>
				<h2 style={{ ...commonStyle.title, margin: 0 }}>Delete workout?</h2>
				<p style={{ margin: 0, color: colors.blueLight, lineHeight: 1.5 }}>
					This removes the workout and its recorded exercises. This action cannot be undone.
				</p>
				{deleteError && (
					<p role="alert" style={{ margin: 0, color: colors.red, fontSize: '16px' }}>
						{deleteError}
					</p>
				)}
				<div style={commonStyle.popupButtons}>
					<button
						type="button"
						style={{ ...commonStyle.popupDeleteButton, flex: '1 1 130px' }}
						onClick={handleConfirmDelete}
						disabled={isDeleting}
					>
						{isDeleting ? 'Deleting…' : 'Delete workout'}
					</button>
					<button
						type="button"
						style={commonStyle.popupCancelButton}
						onClick={handleClosePopup}
						disabled={isDeleting}
					>
						Cancel
					</button>
				</div>
			</Popup>
		</>
	);
}
