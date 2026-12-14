import React, { useCallback, useContext, useMemo, useState } from 'react';
import { GlobalContext } from '../../../../../context/GlobalContext';
import SetRow from './SetRow';
import SetTypeMenu from './SetTypeMenu';
import { createSetTableStyles } from './setTableStyles';
import { getSetLabel } from './setTableUtils';

const HEADERS = ['Set', 'Previous', 'Kg', 'Reps', '✓'];

export default function ExerciseSetTable({
	sets,
	onUpdateSet,
	onCommitSet = () => { },
	onToggleComplete,
	onChangeSetType,
	onAddSet,
	onRemoveSet,
	onCopyPrevious,
}) {
	const { mainColor } = useContext(GlobalContext);
	const styles = useMemo(() => createSetTableStyles(mainColor), [mainColor]);
	const [menuSetId, setMenuSetId] = useState(null);
	const closeMenu = useCallback(() => setMenuSetId(null), []);

	const menuIndex = sets.findIndex((set) => set.id === menuSetId);
	const menuSet = menuIndex >= 0 ? sets[menuIndex] : null;
	// What this set would be numbered if switched to Normal.
	const normalLabel = menuSet
		? getSetLabel(sets.map((set, index) => (index === menuIndex ? { ...set, type: 'N' } : set)), menuIndex)
		: '1';

	return (
		<div style={styles.wrapper} onClick={(event) => event.stopPropagation()}>
			<div style={styles.table} role="table">
				<div style={styles.headerRow} role="row">
					{HEADERS.map((label) => <span key={label}>{label}</span>)}
				</div>
				{sets.map((set, index) => (
					<SetRow
						key={set.id}
						set={set}
						index={index}
						label={getSetLabel(sets, index)}
						styles={styles}
						onUpdateSet={onUpdateSet}
						onCommitSet={onCommitSet}
						onToggleComplete={onToggleComplete}
						onCopyPrevious={onCopyPrevious}
						onOpenTypeMenu={setMenuSetId}
					/>
				))}
			</div>
			<button type="button" style={styles.addSetButton} onClick={onAddSet}>
				+ Add Set
			</button>
			<SetTypeMenu
				isOpen={Boolean(menuSet)}
				set={menuSet}
				normalLabel={normalLabel}
				styles={styles}
				onChangeSetType={onChangeSetType}
				onRemoveSet={onRemoveSet}
				onClose={closeMenu}
			/>
		</div>
	);
}
