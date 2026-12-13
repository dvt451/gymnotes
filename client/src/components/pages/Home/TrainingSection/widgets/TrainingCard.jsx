import React, { useContext } from 'react';
import { FaChevronRight } from 'react-icons/fa';
import { createHomeStyle } from '../../homeStyles';
import { GlobalContext } from '../../../../../context/GlobalContext';

const formatLastSession = (dateString) => {
	if (!dateString) return '';
	const [year, month, day] = String(dateString).slice(0, 10).split('-').map(Number);
	if (!year || !month || !day) return '';
	return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
		.format(new Date(year, month - 1, day));
};

function TrainingCard({ item, editState, onClick }) {
	const { mainColor } = useContext(GlobalContext);

	const homeStyle = createHomeStyle(mainColor);

	return (
		<button
			type="button"
			onClick={() => onClick(item)}
			style={{
				...homeStyle.trainingCard,
				...(editState && homeStyle.trainingCardEditMode)
			}}
		>
			<span style={homeStyle.trainingCardDetails}>
				<span style={homeStyle.trainingCardName}>{item.name}</span>
				<span style={homeStyle.trainingCardDescription}>
					{item.sessionCount || 0} {item.sessionCount === 1 ? 'session' : 'sessions'}
					{item.lastSessionDate ? ` • Last: ${formatLastSession(item.lastSessionDate)}` : ''}
				</span>
				{editState && <span style={homeStyle.editBadge}>Click to edit</span>}
			</span>
			<span style={homeStyle.trainingCardTrailing}>
				<span style={homeStyle.trainingSessionBadge}>
					{item.sessionCount || 0} {item.sessionCount === 1 ? 'workout' : 'workouts'}
				</span>
				<FaChevronRight aria-hidden="true" style={homeStyle.trainingChevron} />
			</span>
		</button>
	);
}

export default TrainingCard;