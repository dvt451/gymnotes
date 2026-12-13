import React, { useState } from 'react';
import {
	BsArrowCounterclockwise,
	BsCalendar3,
	BsChevronDown,
	BsChevronUp,
} from 'react-icons/bs';

const formatCompactDate = (value) => {
	if (!value) return 'No data';
	const [year, month, day] = String(value).slice(0, 10).split('-');
	if (!year || !month || !day) return 'No data';
	return `${day}.${month}.${year}`;
};

const parseUtcDate = (value) => {
	if (!value) return Number.NaN;
	const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
	if (!year || !month || !day) return Number.NaN;
	return Date.UTC(year, month - 1, day);
};

export default function ProgressDateRangeSection({
	appliedEndDate,
	appliedStartDate,
	firstCountedDate,
	lastCountedDate,
	onApplyRange,
	onOpenDatePicker,
	onResetRange,
	onSelectQuickRange,
	pickerError,
	progressStyles,
	selectedEndDate,
	selectedStartDate,
}) {
	const [isExpanded, setIsExpanded] = useState(true);
	const startDate = selectedStartDate || appliedStartDate || firstCountedDate;
	const endDate = selectedEndDate || appliedEndDate || lastCountedDate;
	const rangeStart = parseUtcDate(startDate);
	const rangeEnd = parseUtcDate(endDate);
	const rangeDays = Number.isFinite(rangeStart) && Number.isFinite(rangeEnd)
		? Math.round((rangeEnd - rangeStart) / 86400000) + 1
		: null;

	const renderDateField = (label, value, mode) => (
		<div style={progressStyles.dateRangeField}>
			<span style={progressStyles.dateRangeFieldLabel}>{label}</span>
			<button
				type="button"
				style={progressStyles.dateRangeDateButton}
				onClick={() => onOpenDatePicker(mode)}
				aria-label={`Select ${label.toLowerCase()}`}
			>
				<span>{formatCompactDate(value)}</span>
				<BsCalendar3 aria-hidden="true" />
			</button>
		</div>
	);

	return (
		<section style={progressStyles.dateRangeCard} aria-label="Statistics period">
			<div style={progressStyles.dateRangeHeader}>
				<span style={progressStyles.dateRangeIcon} aria-hidden="true">
					<BsCalendar3 />
				</span>
				<div style={progressStyles.dateRangeSummary}>
					<span style={progressStyles.dateRangeEyebrow}>Statistics period</span>
					<strong style={progressStyles.dateRangeSummaryValue}>
						{formatCompactDate(startDate)} – {formatCompactDate(endDate)}
					</strong>
				</div>
				<div style={progressStyles.quickRangeButtons} role="group" aria-label="Quick date ranges">
					{[9, 30].map((dayCount) => (
						<button
							key={dayCount}
							type="button"
							aria-pressed={rangeDays === dayCount}
							onClick={() => onSelectQuickRange(dayCount)}
							style={{
								...progressStyles.quickRangeButton,
								...(rangeDays === dayCount ? progressStyles.quickRangeButtonActive : {}),
							}}
						>
							{dayCount}D
						</button>
					))}
				</div>
				<button
					type="button"
					style={progressStyles.dateRangeToggle}
					onClick={() => setIsExpanded((current) => !current)}
					aria-expanded={isExpanded}
					aria-label={isExpanded ? 'Collapse date range controls' : 'Expand date range controls'}
				>
					{isExpanded ? <BsChevronUp aria-hidden="true" /> : <BsChevronDown aria-hidden="true" />}
				</button>
			</div>
			{isExpanded && (
				<div style={progressStyles.dateRangeEditor}>
					<div style={progressStyles.dateRangeFields}>
						{renderDateField('From date', startDate, 'start')}
						{renderDateField('To date', endDate, 'end')}
					</div>
					<div style={progressStyles.dateRangeActions}>
						<button
							type="button"
							style={progressStyles.dateRangeApply}
							onClick={onApplyRange}
						>
							Apply
						</button>
						<button
							type="button"
							style={progressStyles.dateRangeReset}
							onClick={onResetRange}
							aria-label="Reset date range"
							title="Reset date range"
						>
							<BsArrowCounterclockwise aria-hidden="true" />
						</button>
					</div>
					{pickerError && (
						<p role="alert" style={progressStyles.dateRangeError}>
							{pickerError}
						</p>
					)}
				</div>
			)}
		</section>
	);
}
