import React from 'react';
import { FaCheck } from 'react-icons/fa';
import { formatPrevious } from './setTableUtils';

export default function SetRow({
	set,
	label,
	index,
	styles,
	onUpdateSet,
	onCommitSet,
	onToggleComplete,
	onCopyPrevious,
	onOpenTypeMenu,
}) {
	const hasPrevious = Boolean(set.previous);
	const previousText = formatPrevious(set.previous);
	const lockedWhilePending = Boolean(set.pending);

	return (
		<div style={styles.row(index, set.completed)} role="row">
			<div style={styles.cell}>
				<button
					type="button"
					style={styles.setBadge(set.type)}
					onClick={() => onOpenTypeMenu(set.id)}
					aria-label={`Set ${label}, change set type`}
				>
					{label}
				</button>
			</div>
			<div style={styles.cell}>
				<button
					type="button"
					style={styles.previousButton(hasPrevious)}
					onClick={() => hasPrevious && onCopyPrevious(set.id)}
					disabled={!hasPrevious || lockedWhilePending}
					title={hasPrevious ? `Use ${previousText}` : 'No previous data'}
				>
					{previousText}
				</button>
			</div>
			<div style={styles.cell}>
				<input
					type="text"
					inputMode="decimal"
					style={styles.input(set.completed, set.invalid)}
					value={set.weight}
					placeholder={set.previous ? String(set.previous.weight) : '0'}
					aria-label={`Set ${label} weight in kilograms`}
					onChange={(event) => onUpdateSet(set.id, { weight: event.target.value })}
					onBlur={() => onCommitSet(set.id)}
					disabled={lockedWhilePending}
				/>
			</div>
			<div style={styles.cell}>
				<input
					type="text"
					inputMode="numeric"
					style={styles.input(set.completed, set.invalid)}
					value={set.reps}
					placeholder={set.previous ? String(set.previous.reps) : '0'}
					aria-label={`Set ${label} repetitions`}
					onChange={(event) => onUpdateSet(set.id, { reps: event.target.value })}
					onBlur={() => onCommitSet(set.id)}
					disabled={lockedWhilePending}
				/>
			</div>
			<div style={styles.cell}>
				<button
					type="button"
					style={styles.checkButton(set.completed)}
					onClick={() => onToggleComplete(set.id)}
					aria-pressed={set.completed}
					aria-label={set.completed ? `Mark set ${label} as not done` : `Mark set ${label} as done`}
					disabled={lockedWhilePending}
				>
					<FaCheck aria-hidden="true" />
				</button>
			</div>
		</div>
	);
}
