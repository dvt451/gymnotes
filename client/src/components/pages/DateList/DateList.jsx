import React, { useContext, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import DateItem from './DateItem';
import DatePickerModal from './DatePickerModal';
import { useDateListLogic } from './dateListLogic';
import Header from '../../widgets/Header';
import { createDateListStyles } from './DateListStyles';
import { GlobalContext } from '../../../context/GlobalContext';
import SectionSkeleton from '../../widgets/Loading/SectionSkeleton';
import { FaPen } from 'react-icons/fa';
import { FiCalendar, FiPlus } from 'react-icons/fi';

const getLocalDateString = (date) => [
	date.getFullYear(),
	String(date.getMonth() + 1).padStart(2, '0'),
	String(date.getDate()).padStart(2, '0'),
].join('-');

export default function DateList() {
	const location = useLocation();
	const { trainingId } = useParams();
	const [editState, setEditState] = useState(false);
	const { trainingText, trainingTitle } = location.state || {};
	const {
		datesByTraining,
		showPicker,
		setShowPicker,
		selectedDate,
		setSelectedDate,
		addDate,
		deleteDate,
		openDayDetails,
		isLoading,
		updateDate,
		requestDeleteDate,
		deletePopupOpen,
		setDeletePopupOpen,
		dateToDelete,
	} = useDateListLogic(trainingId, trainingText, trainingTitle);

	const { mainColor } = useContext(GlobalContext);
	const [addError, setAddError] = useState(null);
	const dateListStyles = createDateListStyles(mainColor);

	const handleAddDate = async (date = selectedDate) => {
		const formatted = getLocalDateString(date);
		try {
			await addDate(formatted);
			setShowPicker(false);
			setAddError(null);
		} catch (err) {
			setAddError(err.message);
		}
	};

	const handleAddToday = () => handleAddDate(new Date());

	const handleClosePicker = () => {
		setShowPicker(false);
		setAddError(null);
	};

	const handleToggleEdit = () => setEditState(!editState);

	if (!trainingId) {
		return <div style={dateListStyles.errorMessage}>Error: training ID is missing</div>;
	}

	const today = getLocalDateString(new Date());
	const currentDates = datesByTraining[trainingId] || [];
	const todayExists = currentDates.some((item) => item.date === today);
	const hasLoadedDates = Object.prototype.hasOwnProperty.call(datesByTraining, trainingId);
	const isInitialLoading = isLoading && !hasLoadedDates;

	return (
		<>
			<Header />
			<div style={dateListStyles.container}>
				{isInitialLoading ? (
					<>
						<div style={dateListStyles.trainingHeader}>
							<div className="ui-skeleton" style={{ width: '54%', height: '27px' }}></div>
							<div className="ui-skeleton" style={{ width: '75%', height: '15px' }}></div>
						</div>
						<div style={dateListStyles.content}>
							<SectionSkeleton
								showHeader={false}
								cards={3}
								cardHeight={70}
								cardGap={8}
								style={dateListStyles.datesList}
							/>
						</div>
					</>
				) : (
					<>
						<div style={dateListStyles.headerContent}>
							<div style={dateListStyles.trainingHeader}>
								<div style={dateListStyles.titleRow}>
									<h1 style={dateListStyles.trainingTitle}>
										{trainingText || trainingTitle || 'Workout'}
									</h1>
									<span style={dateListStyles.workoutCountBadge}>
										{currentDates.length} {currentDates.length === 1 ? 'workout' : 'workouts'} logged
									</span>
								</div>
								<p style={dateListStyles.subtitle}>Select a session to view or log sets</p>
							</div>
							{currentDates.length > 0 && (
								<button
									type="button"
									style={dateListStyles.editControl}
									onClick={handleToggleEdit}
									aria-pressed={editState}
								>
									<FaPen aria-hidden="true" style={{ color: mainColor || 'var(--green)' }} />
									{editState ? 'Done' : 'Edit'}
								</button>
							)}
						</div>
						<div style={dateListStyles.content}>
							<div style={dateListStyles.datesList}>
								{currentDates.length === 0 ? (
									<div style={dateListStyles.emptyState}>
										<p style={dateListStyles.emptyStateText}>
											No workout days yet. Tap "Today" or pick a date to add your first
											session, then log exercises and sets inside it.
										</p>
									</div>
								) : (
									[...currentDates]
										.sort((a, b) => new Date(b.date) - new Date(a.date))
										.map((item) => (
											<DateItem
												key={item._id || item.id}
												item={item}
												today={today}
												onOpen={openDayDetails}
												deleteDate={() => deleteDate()}
												editState={editState}
												onUpdate={updateDate}
												requestDeleteDate={() => requestDeleteDate(item._id)}
												deletePopupOpen={deletePopupOpen && dateToDelete === item._id}
												setDeletePopupOpen={setDeletePopupOpen}
												mainColor={mainColor}
											/>
										))
								)}
							</div>

							<div style={dateListStyles.buttonContainer}>
								{addError && <p role="alert" style={dateListStyles.addError}>{addError}</p>}
								<button
									type="button"
									style={{
										...dateListStyles.addTodayButton,
										...(todayExists && { opacity: 0.55, cursor: 'not-allowed' }),
										...(isLoading && { opacity: 0.7, cursor: 'wait' }),
									}}
									onClick={handleAddToday}
									disabled={todayExists || isLoading}
								>
									<FiPlus aria-hidden="true" style={{ fontSize: '18px' }} />
									{todayExists ? 'Today added' : 'Add today'}
									<span style={{ fontSize: '14px', fontWeight: 500, opacity: 0.75 }}>
										({new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date())})
									</span>
								</button>
								<button
									type="button"
									style={dateListStyles.chooseDateButton}
									onClick={() => {
										setAddError(null);
										setShowPicker(true);
									}}
									disabled={isLoading}
								>
									<FiCalendar aria-hidden="true" />
									Choose date
								</button>
							</div>
						</div>
					</>
				)}

				<DatePickerModal
					visible={showPicker}
					selectedDate={selectedDate}
					onSelect={setSelectedDate}
					onClose={handleClosePicker}
					error={addError}
					onAdd={handleAddDate}
				/>
			</div>
		</>
	);
}
