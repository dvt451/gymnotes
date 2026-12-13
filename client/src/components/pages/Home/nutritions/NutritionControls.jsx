import React, { useContext } from 'react'
import { FaPen } from 'react-icons/fa';
import { createHomeStyle } from '../homeStyles';
import { GlobalContext } from '../../../../context/GlobalContext';

export default function NutritionControls({
	onEditTargets
}) {
	const { mainColor } = useContext(GlobalContext);
	const homeStyle = createHomeStyle(mainColor);

	return (
		<button
			type="button"
			onClick={onEditTargets}
			style={homeStyle.sectionEditButton}
			aria-label="Edit daily nutrition targets"
		>
			Edit
			<FaPen aria-hidden="true" style={{ fontSize: '10px' }} />
		</button>
	)
}
