import React, { useContext } from 'react';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { createCommonStyle } from '../../../styles/commonStyle';
import './styles/style.scss';
import { GlobalContext } from '../../../context/GlobalContext';
import Popup from '../../widgets/Popup';
import { FiCalendar } from 'react-icons/fi';

export default function DatePickerModal({
	visible,
	selectedDate,
	onSelect,
	onClose,
	onAdd,
	error,
	title = "Выберите дату",
	buttonText = "Добавить"
}) {
	const { mainColor } = useContext(GlobalContext);
	const commonStyle = createCommonStyle(mainColor);
	const hasSelectedDate = selectedDate instanceof Date && !Number.isNaN(selectedDate.getTime());
	const selectedDateLabel = hasSelectedDate
		? new Intl.DateTimeFormat('en-US', {
			weekday: 'short',
			month: 'long',
			day: 'numeric',
			year: 'numeric',
		}).format(selectedDate)
		: 'Choose a day from the calendar';
	const handleAddClick = (e) => {
		e.stopPropagation();
		onAdd();
	};
	if (!visible) return null;

	return (
		<Popup
			isOpen={visible}
			onClose={onClose}
			ariaLabel={title}
			contentStyle={{ maxWidth: '1200px' }}
			containerStyle={{ padding: '4px 20px 20px' }}
		>
			<div
				className="date-picker-modal"
				style={{ '--date-picker-accent': mainColor || '#92e33c' }}
			>
				<div className="date-picker-heading">
					<h2 style={{ ...commonStyle.title, margin: 0 }}>{title}</h2>
					<div className="date-picker-selection" aria-live="polite">
						<FiCalendar aria-hidden="true" className="date-picker-selection-icon" />
						<div className="date-picker-selection-copy">
							<span className="date-picker-selection-label">
								{hasSelectedDate ? 'Selected date' : 'Date'}
							</span>
							<span className="date-picker-selection-value">{selectedDateLabel}</span>
						</div>
					</div>
				</div>

			{error && (
					<div className="date-picker-error" role="alert">
						{error}
					</div>
			)}

				<div className="date-picker-calendar">
					<ReactDatePicker
						selected={selectedDate}
						onChange={onSelect}
						inline
						showMonthDropdown
						showYearDropdown
						dropdownMode="select"
						calendarClassName="custom-calendar"
						dateFormat="yyyy-MM-dd"
					/>
				</div>

				<div className="date-picker-actions">
					<button
						type="button"
						style={{ ...commonStyle.button, ...commonStyle.popupCancelButton }}
						onClick={onClose}
					>
						Отмена
					</button>
					<button
						type="button"
						style={{ ...commonStyle.button, ...commonStyle.popupCreateButton }}
						onClick={handleAddClick}
					>
						{buttonText}
					</button>
				</div>
			</div>
		</Popup>
	);
}
