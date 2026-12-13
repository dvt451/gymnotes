// styles/commonStyle.js

export const colors = {
	blueDark: 'var(--app-background, #11171e)',
	blueLight: 'var(--blueLight, #00C8FF)',
	labelBG: 'var(--app-label-color, #181E23)',
	green: 'var(--green, #92E33C)',
	orange: 'var(--orange, #FFCC00)',
	red: '#E33C3F',
	gray: 'var(--app-muted-text-color, #4d4d4d)',
	text: 'var(--app-text-color, #ffffff)',
	mutedText: 'var(--app-muted-text-color, #aeb8c7)',
	accentText: 'var(--app-accent-text-color, #11171e)',
	labelText: 'var(--app-label-text-color, #ffffff)',
	exerciseText: 'var(--app-exercise-item-text-color, #ffffff)',
	errorText: 'var(--app-error-text-color, #11171e)',
	blueText: 'var(--app-blue-text-color, #11171e)',
	orangeText: 'var(--app-orange-text-color, #11171e)',
	card: 'var(--app-card-color, #11161d)',
	raised: 'var(--app-raised-color, #1a2028)',
	control: 'var(--app-control-color, #202630)',
	border: 'var(--app-border-color, #252b34)',
	white: '#FFFFFF',
	black: '#000000',
	inputBorder: 'var(--app-border-color, #BFBFBF)',
	popupBG: 'var(--app-card-color, #3A393D)',
	popupBorderColor: 'var(--app-border-color, #4E4D51)'
};

export const toRem = (value) => {
	return `${value / 16}rem`;
};

// Функция для создания стилей с динамическим цветом
export const createCommonStyle = (mainColor) => ({
	titleHeader: {
		display: 'flex',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: toRem(15),
	},
	gradient: {
		position: 'fixed',
		inset: 0,
		width: '100%',
		height: '100%',
		// minHeight: '100dvh',
		zIndex: 0,
		// opacity: 0.5,
		pointerEvents: 'none',
		// background: `#21272f`,
		// background: `linear-gradient(135deg, ${mainColor || colors.green} 0%, rgba(255, 255, 255, 0) 100%)`,
	},
	title: {
		fontSize: toRem(20),
		fontWeight: 'bold',
	},
	commonSection: {
		backgroundColor: 'var(--app-card-color, #11171e)',
		border: '1px solid var(--app-border-color, color-mix(in srgb, var(--green) 20%, transparent))',
		borderRadius: toRem(18),
		padding: toRem(18),
		backdropFilter: 'blur(12px)',
		boxShadow: 'var(--app-shadow, 0 18px 40px rgba(0, 0, 0, 0.19))',
		width: '100%',
	},
	EditButton: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(10),
	},
	exerciseEditButton: {
		position: 'fixed',
		right: toRem(20),
		bottom: toRem(20),
		zIndex: 10,
		borderRadius: '50%',
		border: '2px solid ' + colors.orange,
		width: toRem(50),
		height: toRem(50),
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		backgroundColor: colors.labelBG,
		color: colors.labelText,
		opacity: 0.9,
	},
	exerciseEditButtonEditing: {
		backgroundColor: colors.orange,
		opacity: 1,
	},
	EditButtonText: {
		fontSize: toRem(20),
		opacity: .25,
		fontWeight: 'bold',
	},
	button: {
		width: '100%',
		borderRadius: toRem(10),
		fontWeight: 'bold',
		textAlign: 'center',
		cursor: 'pointer',
		border: 'none',
	},

	label: {
		display: 'flex',
		width: '100%',
		alignItems: 'center',
		backgroundColor: colors.labelBG,
		borderRadius: toRem(12),
		cursor: 'pointer',
		transition: 'all 0.3s ease',
		overflow: 'hidden',
		padding: toRem(20) + ' ' + toRem(15),
	},
	popupLayer: {
		position: 'absolute',
		top: 0,
		left: 0,
		width: '100%',
		height: '100%',
		backgroundColor: colors.blueDark,
		opacity: 0.5,
	},
	popupCreateButton: {
		minHeight: toRem(44),
		flex: '1 1 130px',
		padding: `${toRem(10)} ${toRem(14)}`,
		backgroundColor: mainColor || colors.green,
		color: colors.accentText,
		border: 'none',
		borderRadius: toRem(12),
		cursor: 'pointer',
		fontWeight: 700,
		'&:hover': {
			opacity: 0.9,
		}
	},
	popupCancelButton: {
		minHeight: toRem(44),
		flex: '1 1 130px',
		padding: `${toRem(10)} ${toRem(14)}`,
		backgroundColor: colors.labelBG,
		color: colors.labelText,
		border: `1px solid ${colors.popupBorderColor}`,
		borderRadius: toRem(12),
		cursor: 'pointer',
		fontWeight: 600,
		'&:hover': {
			opacity: 0.9,
		}
	},
	popupDeleteButton: {
		minHeight: toRem(44),
		padding: `${toRem(10)} ${toRem(14)}`,
		backgroundColor: colors.red,
		color: colors.errorText,
		border: 'none',
		borderRadius: toRem(12),
		cursor: 'pointer',
		fontWeight: 700,
		'&:hover': {
			opacity: 0.9,
		}
	},
	popupButtons: {
		display: 'flex',
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: toRem(10),
	},
});