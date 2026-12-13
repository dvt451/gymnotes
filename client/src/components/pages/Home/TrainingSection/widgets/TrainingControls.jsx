import React, { useContext } from 'react';
import { FaPen } from 'react-icons/fa';
import { GlobalContext } from '../../../../../context/GlobalContext';
import { createHomeStyle } from '../../homeStyles';

function TrainingControls({
	editState,
	onToggleEdit,
}) {
	const { mainColor } = useContext(GlobalContext);
	const homeStyle = createHomeStyle(mainColor);
	return (
		<button
			type="button"
			onClick={onToggleEdit}
			style={{
				...homeStyle.sectionEditButton,
				...(editState && { color: 'var(--orange)' }),
			}}
			aria-pressed={editState}
		>
			{editState ? 'Done' : 'Edit'}
			<FaPen aria-hidden="true" style={{ fontSize: '10px' }} />
		</button>
	);
}

export default TrainingControls;