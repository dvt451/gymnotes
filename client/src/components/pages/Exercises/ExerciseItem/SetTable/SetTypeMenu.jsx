import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SET_TYPES } from './setTableUtils';

export default function SetTypeMenu({
	isOpen,
	set,
	normalLabel,
	styles,
	onChangeSetType,
	onRemoveSet,
	onClose,
}) {
	useEffect(() => {
		if (!isOpen) return undefined;
		const handleKeyDown = (event) => {
			if (event.key === 'Escape') onClose();
		};
		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [isOpen, onClose]);

	if (!isOpen || !set) return null;

	const options = [
		{ type: SET_TYPES.WARMUP, badge: 'W', label: 'Warm-up' },
		{ type: SET_TYPES.NORMAL, badge: normalLabel, label: 'Normal' },
		{ type: SET_TYPES.FAILURE, badge: 'F', label: 'Failure' },
		{ type: SET_TYPES.DROP, badge: 'D', label: 'Drop set' },
	];

	return createPortal(
		<div style={styles.backdrop} onClick={onClose}>
			<div
				role="dialog"
				aria-modal="true"
				aria-label="Set type"
				style={styles.sheet}
				onClick={(event) => event.stopPropagation()}
			>
				<p style={styles.sheetTitle}>Set type</p>
				{options.map((option) => (
					<button
						key={option.type}
						type="button"
						style={styles.menuOption(set.type === option.type, false)}
						onClick={() => {
							onChangeSetType(set.id, option.type);
							onClose();
						}}
					>
						<span style={styles.menuOptionBadge(option.type)}>{option.badge}</span>
						{option.label}
					</button>
				))}
				<button
					type="button"
					style={styles.menuOption(false, true)}
					onClick={() => {
						onRemoveSet(set.id);
						onClose();
					}}
				>
					<span style={{ ...styles.menuOptionBadge('X'), color: '#F43F5E' }}>✕</span>
					Remove set
				</button>
			</div>
		</div>,
		document.body
	);
}
