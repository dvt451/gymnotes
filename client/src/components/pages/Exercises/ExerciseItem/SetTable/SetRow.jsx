import React from 'react';
import { FaCheck } from 'react-icons/fa';
import SwipeToDelete from './SwipeToDelete';
import { formatPrevious } from './setTableUtils';

// Enter / the keyboard's arrow key moves to the next input (weight -> reps -> next set).
const focusNextInput = (event, isLast) => {
	if (event.key !== 'Enter') return;
	event.preventDefault();

	const table = event.currentTarget.closest('[role="table"]');
	const inputs = table ? [...table.querySelectorAll('input[data-set-input]')] : [];
	const next = inputs[inputs.indexOf(event.currentTarget) + 1];

	if (next && !isLast) next.focus();
	else event.currentTarget.blur();
};

export default function SetRow({
	set,
	label,
	index,
	isLast = false,
	styles,
	onUpdateSet,
	onCommitSet,
	onToggleComplete,
	onCopyPrevious,
	onOpenTypeMenu,
	onRemoveSet,
}) {
	const hasPrevious = Boolean(set.previous);
	const previousText = formatPrevious(set.previous);
	const lockedWhilePending = Boolean(set.pending);

	return (
		<SwipeToDelete onDelete={() => onRemoveSet(set.id)}>
		<div style={styles.row(index)} role="row">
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
					data-set-input
					enterKeyHint="next"
					onFocus={(event) => event.target.select()}
					onKeyDown={(event) => focusNextInput(event, false)}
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
					data-set-input
					enterKeyHint={isLast ? 'done' : 'next'}
					onFocus={(event) => event.target.select()}
					onKeyDown={(event) => focusNextInput(event, isLast)}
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
		</SwipeToDelete>
	);
}
