import React, { useContext } from 'react'
import { FaPen } from 'react-icons/fa';
import { createCommonStyle } from '../../../styles/commonStyle';
import { GlobalContext } from '../../../context/GlobalContext';

export default function EditButton({
	editState,
	setEditState
}) {
	const { mainColor } = useContext(GlobalContext);
	const commonStyle = createCommonStyle(mainColor);

	return (
		<button style={{
			...commonStyle.exerciseEditButton,
			bottom: 'calc(76px + env(safe-area-inset-bottom, 0px))',
			...editState && commonStyle.exerciseEditButtonEditing
		}} onClick={() => setEditState(!editState)}>
				{editState ? <img src="/img/icons/editblack.png" alt="icon" /> : <FaPen aria-hidden="true" style={{ width: '24px', height: '24px', color: 'var(--orange)' }} />}
		</button >
	)
}
