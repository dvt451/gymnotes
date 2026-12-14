import { colors, toRem } from '../../../../../styles/commonStyle';

export const SET_TABLE_COLUMNS = '36px 1fr 64px 56px 40px';

export const SET_TYPE_COLORS = {
	W: '#F59E0B',
	F: '#F43F5E',
	D: '#0EA5E9',
};

const tint = (color, percent, base = 'transparent') =>
	`color-mix(in srgb, ${color} ${percent}%, ${base})`;

export const createSetTableStyles = (mainColor) => {
	const accent = mainColor || 'var(--green, #92E33C)';
	const rowBase = {
		display: 'grid',
		gridTemplateColumns: SET_TABLE_COLUMNS,
		columnGap: toRem(4),
		alignItems: 'center',
		padding: `${toRem(4)} ${toRem(8)}`,
		minHeight: toRem(46),
		boxSizing: 'border-box',
	};

	return {
		wrapper: {
			width: '100%',
			display: 'flex',
			flexDirection: 'column',
			gap: toRem(8),
		},
		table: {
			borderRadius: toRem(12),
			overflow: 'hidden',
			border: `1px solid ${colors.border}`,
			backgroundColor: colors.card,
		},
		headerRow: {
			...rowBase,
			minHeight: toRem(30),
			backgroundColor: colors.raised,
			color: colors.mutedText,
			fontSize: toRem(11),
			fontWeight: 700,
			letterSpacing: '0.06em',
			textTransform: 'uppercase',
			textAlign: 'center',
		},
		row: (index, completed) => ({
			...rowBase,
			backgroundColor: completed
				? tint(accent, 18, colors.card)
				: index % 2 === 0 ? colors.card : colors.raised,
			transition: 'background-color 0.15s ease',
		}),
		cell: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			minWidth: 0,
		},
		setBadge: (type) => {
			const badgeColor = SET_TYPE_COLORS[type];
			return {
				minWidth: toRem(28),
				height: toRem(28),
				padding: `0 ${toRem(4)}`,
				boxSizing: 'border-box',
				display: 'inline-flex',
				alignItems: 'center',
				justifyContent: 'center',
				borderRadius: toRem(8),
				border: badgeColor ? `1px solid ${tint(badgeColor, 45)}` : '1px solid transparent',
				backgroundColor: badgeColor ? tint(badgeColor, 16) : 'transparent',
				color: badgeColor || colors.text,
				fontSize: toRem(15),
				fontWeight: 700,
				fontVariantNumeric: 'tabular-nums',
				cursor: 'pointer',
			};
		},
		previousButton: (enabled) => ({
			width: '100%',
			padding: toRem(2),
			border: 'none',
			background: 'transparent',
			color: colors.mutedText,
			fontSize: toRem(12),
			lineHeight: 1.15,
			fontVariantNumeric: 'tabular-nums',
			textAlign: 'center',
			cursor: enabled ? 'pointer' : 'default',
		}),
		input: (completed, invalid) => ({
			width: '100%',
			height: toRem(34),
			padding: `0 ${toRem(2)}`,
			boxSizing: 'border-box',
			borderRadius: toRem(8),
			border: `1px solid ${invalid ? '#F43F5E' : completed ? tint(accent, 40) : colors.border}`,
			backgroundColor: completed ? 'transparent' : colors.control,
			color: colors.text,
			fontSize: toRem(16),
			fontWeight: 600,
			fontVariantNumeric: 'tabular-nums',
			textAlign: 'center',
			outline: 'none',
		}),
		checkButton: (completed) => ({
			width: toRem(32),
			height: toRem(32),
			display: 'inline-flex',
			alignItems: 'center',
			justifyContent: 'center',
			borderRadius: toRem(9),
			border: `1px solid ${completed ? accent : colors.border}`,
			backgroundColor: completed ? accent : colors.control,
			color: completed ? colors.accentText : colors.mutedText,
			fontSize: toRem(14),
			cursor: 'pointer',
		}),
		addSetButton: {
			width: '100%',
			height: toRem(42),
			borderRadius: toRem(10),
			border: 'none',
			backgroundColor: colors.control,
			color: colors.text,
			fontSize: toRem(15),
			fontWeight: 600,
			cursor: 'pointer',
		},
		backdrop: {
			position: 'fixed',
			inset: 0,
			zIndex: 1000,
			display: 'flex',
			alignItems: 'flex-end',
			justifyContent: 'center',
			backgroundColor: 'rgba(15, 23, 42, 0.45)',
		},
		sheet: {
			width: '100%',
			maxWidth: toRem(480),
			boxSizing: 'border-box',
			padding: `${toRem(12)} ${toRem(12)} calc(${toRem(12)} + env(safe-area-inset-bottom, 0px))`,
			borderRadius: `${toRem(18)} ${toRem(18)} 0 0`,
			backgroundColor: colors.card,
			border: `1px solid ${colors.border}`,
			display: 'flex',
			flexDirection: 'column',
			gap: toRem(4),
		},
		sheetTitle: {
			margin: `0 0 ${toRem(6)}`,
			color: colors.mutedText,
			fontSize: toRem(12),
			fontWeight: 700,
			letterSpacing: '0.06em',
			textTransform: 'uppercase',
			textAlign: 'center',
		},
		menuOption: (selected, danger) => ({
			display: 'flex',
			alignItems: 'center',
			gap: toRem(12),
			width: '100%',
			minHeight: toRem(46),
			padding: `0 ${toRem(10)}`,
			border: 'none',
			borderRadius: toRem(10),
			backgroundColor: selected ? tint(colors.blueLight, 12, colors.card) : 'transparent',
			color: danger ? '#F43F5E' : colors.text,
			fontSize: toRem(16),
			fontWeight: selected ? 700 : 500,
			textAlign: 'left',
			cursor: 'pointer',
		}),
		menuOptionBadge: (type) => ({
			...createBadgeBase(type),
		}),
	};
};

const createBadgeBase = (type) => {
	const badgeColor = SET_TYPE_COLORS[type];
	return {
		width: toRem(28),
		height: toRem(28),
		display: 'inline-flex',
		alignItems: 'center',
		justifyContent: 'center',
		flexShrink: 0,
		borderRadius: toRem(8),
		backgroundColor: badgeColor ? tint(badgeColor, 16) : colors.control,
		color: badgeColor || colors.text,
		fontSize: toRem(14),
		fontWeight: 700,
	};
};
