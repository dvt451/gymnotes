import React, { useContext } from 'react';
import { FaPen } from 'react-icons/fa';
import { colors, createCommonStyle } from '../../../../../styles/commonStyle';
import { GlobalContext } from '../../../../../context/GlobalContext';

function TrainingControls({
	editState,
	onToggleEdit,
}) {
	const { mainColor } = useContext(GlobalContext);
	const commonStyle = createCommonStyle(mainColor);
	return (
		<div style={{
			display: 'flex',
			justifyContent: 'space-between',
			alignItems: 'center',
		}}>
			<button
				onClick={onToggleEdit}
				style={{
					...commonStyle.EditButton,
					marginRight: '10px'
				}}
			>
				<span style={{
					...commonStyle.EditButtonText,
					color: editState ? colors.orange : '#fff',
					opacity: editState ? 1 : 0.25
				}}>
					{editState ? 'Editing...' : 'Edit...'}
				</span>
				{editState ?
					<FaPen aria-hidden="true" style={{ width: '24px', height: '24px', color: colors.orange }} />
					: <img src="/img/icons/edit.png" alt="Edit icon" width={20} height={20} style={commonStyle.EditIcon} />
				}
			</button>
		</div>

	);
}

export default TrainingControls;