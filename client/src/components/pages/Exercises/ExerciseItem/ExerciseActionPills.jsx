import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { LuTimer } from 'react-icons/lu';
import { BiMessageAdd } from 'react-icons/bi';
import { colors, toRem } from '../../../../styles/commonStyle';
import { createSetTableStyles } from './SetTable/setTableStyles';
import { formatRest } from './restSettings';

const REST_OPTIONS = [0, 5, 10, 15, 20, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300];
const sheetStyles = createSetTableStyles();

const pillStyle = {
	height: toRem(36),
	padding: `0 ${toRem(12)}`,
	display: 'inline-flex',
	alignItems: 'center',
	gap: toRem(6),
	border: 'none',
	borderRadius: toRem(10),
	backgroundColor: colors.control,
	color: colors.text,
	fontSize: toRem(14),
	fontWeight: 600,
	cursor: 'pointer',
	WebkitTapHighlightColor: 'transparent',
};

export function ExerciseActionPills({ restSeconds, onChangeRest, onAddNote, hasNote }) {
	const [isPickerOpen, setIsPickerOpen] = useState(false);

	return (
		<div style={{ display: 'flex', flexWrap: 'wrap', gap: toRem(8) }} onClick={(event) => event.stopPropagation()}>
			<button type="button" style={pillStyle} onClick={() => setIsPickerOpen(true)}>
				<LuTimer aria-hidden="true" />
				Rest: {formatRest(restSeconds)}
			</button>
			<button type="button" style={pillStyle} onClick={onAddNote}>
				<BiMessageAdd aria-hidden="true" />
				{hasNote ? 'Edit note' : 'Note'}
			</button>
			{isPickerOpen && createPortal(
				<div style={sheetStyles.backdrop} onClick={() => setIsPickerOpen(false)}>
					<div
						role="dialog"
						aria-modal="true"
						aria-label="Rest timer"
						style={{ ...sheetStyles.sheet, maxHeight: '70vh', overflowY: 'auto' }}
						onClick={(event) => event.stopPropagation()}
					>
						<p style={sheetStyles.sheetTitle}>Rest timer</p>
						{REST_OPTIONS.map((option) => (
							<button
								key={option}
								type="button"
								style={sheetStyles.menuOption(option === restSeconds, false)}
								onClick={() => {
									onChangeRest(option);
									setIsPickerOpen(false);
								}}
							>
								{formatRest(option)}
							</button>
						))}
					</div>
				</div>,
				document.body
			)}
		</div>
	);
}
