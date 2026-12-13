// ExercisesStyles.js
import { colors, toRem } from '../../../styles/commonStyle';

export const createExercisesStyles = (mainColor) => ({
	// Основной контейнер
	container: {
		backgroundColor: 'var(--app-background, #06090d)',
		minHeight: '100vh',
		padding: `${toRem(20)} ${toRem(20)} ${toRem(100)}`,
	},

	// Хедер
	header: {
		marginBottom: toRem(30),
		paddingBottom: toRem(20),
		borderBottom: '2px solid var(--blueLight)',
	},

	// Заголовок
	title: {
		fontSize: toRem(18),
		fontWeight: '700',
		color: 'var(--app-text-color, #ffffff)',
		margin: `0 0 ${toRem(10)} 0`,
		lineHeight: 1.3,
	},

	// Дата
	date: {
		fontSize: toRem(18),
		color: 'var(--blueLight)',
		fontWeight: '600',
		margin: 0,
		opacity: 0.9,
	},

	// Сообщение "нет упражнений"
	noExercises: {
		textAlign: 'center',
		color: 'var(--app-muted-text-color, #9aa5b2)',
		fontSize: toRem(16),
		padding: `${toRem(40)} ${toRem(20)}`,
		fontStyle: 'italic',
		backgroundColor: 'var(--app-card-color, rgba(24, 30, 35, 0.5))',
		borderRadius: toRem(10),
		margin: `${toRem(20)} 0`,
	},

	// Сообщение об ошибке
	error: {
		textAlign: 'center',
		color: colors.red,
		fontSize: toRem(16),
		padding: toRem(20),
		backgroundColor: 'rgba(227, 60, 63, 0.1)',
		borderRadius: toRem(10),
		margin: `${toRem(20)} 0`,
	},

	// Модальное окно
	modalOverlay: {
		position: 'fixed',
		top: 0,
		left: 0,
		width: '100%',
		height: '100%',
		zIndex: 1000,
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		backgroundColor: 'rgba(12, 14, 20, 0.8)',
	},

	modalContent: {
		position: 'relative',
		backgroundColor: 'var(--app-card-color, #181e23)',
		borderRadius: toRem(12),
		padding: toRem(30),
		maxWidth: toRem(1200),
		width: '90%',
		border: '2px solid var(--blueLight)',
		boxShadow: '0 10px 40px color-mix(in srgb, var(--blueLight) 20%, transparent)',
	},

	modalTitle: {
		fontSize: toRem(20),
		fontWeight: 'bold',
		color: 'var(--app-text-color, #ffffff)',
		marginBottom: toRem(20),
		textAlign: 'center',
	},

	exerciseInput: {
		width: '100%',
		padding: `${toRem(12)} ${toRem(16)}`,
		backgroundColor: colors.control,
		border: `1px solid ${colors.inputBorder}`,
		borderRadius: toRem(8),
		fontSize: toRem(16),
		color: colors.text,
		marginBottom: toRem(20),
		'&:focus': {
			outline: 'none',
			borderColor: colors.blueLight,
			boxShadow: `0 0 0 2px color-mix(in srgb, ${colors.blueLight} 20%, transparent)`,
		},
	},

	saveButton: {
		width: '100%',
		padding: `${toRem(15)} ${toRem(20)}`,
		backgroundColor: mainColor || colors.green,
		border: 'none',
		borderRadius: toRem(10),
		color: colors.accentText,
		fontSize: toRem(16),
		fontWeight: 'bold',
		cursor: 'pointer',
		transition: 'all 0.3s ease',
		'&:hover': {
			backgroundColor: 'color-mix(in srgb, var(--green) 84%, black)',
			transform: 'translateY(-2px)',
		},
		'&:active': {
			transform: 'translateY(0)',
		},
	},

	// Стили для Templates
	templatesContainer: {
		marginBottom: toRem(30),
	},

	templatesTitle: {
		fontSize: toRem(18),
		color: 'var(--app-text-color, #ffffff)',
		fontWeight: '600',
		marginBottom: toRem(15),
		display: 'flex',
		alignItems: 'center',
		gap: toRem(10),
	},

	templatesList: {
		display: 'flex',
		flexDirection: 'column',
		gap: toRem(10),
		backgroundColor: 'var(--app-card-color, rgba(24, 30, 35, 0.5))',
		borderRadius: toRem(10),
		padding: toRem(15),
	},

	templateItem: {
		backgroundColor: 'var(--app-card-color, #181e23)',
		padding: `${toRem(12)} ${toRem(16)}`,
		borderRadius: toRem(8),
		color: 'var(--app-text-color, #ffffff)',
		border: 'none',
		cursor: 'pointer',
		transition: 'all 0.2s ease',
		textAlign: 'left',
		fontSize: toRem(16),
		'&:hover': {
			backgroundColor: `color-mix(in srgb, ${colors.blueLight} 10%, transparent)`,
			transform: 'translateX(5px)',
		},
	},
	list: {
		display: 'flex',
		flexDirection: 'column',
		gap: toRem(15),
		paddingBottom: toRem(20),
	},

	addButton: {
		width: '100%',
		minHeight: toRem(46),
		boxSizing: 'border-box',
		marginTop: toRem(4),
		padding: `${toRem(10)} ${toRem(14)}`,
		border: '1px dashed var(--app-border-color, #343c47)',
		borderRadius: toRem(15),
		backgroundColor: 'var(--app-card-color, #11161d)',
		color: 'var(--app-text-color, #ffffff)',
		fontSize: toRem(16),
		fontWeight: '600',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		gap: toRem(10),
		cursor: 'pointer',
	},

	// ========== СТИЛИ ДЛЯ КОМПОНЕНТА EXERCISEITEM ==========
	exerciseBlock: {
		backgroundColor: 'var(--app-exercise-item-color, #0e1319)',
		borderRadius: toRem(18),
		overflow: 'hidden',
		border: '1px solid var(--app-border-color, #252b34)',
		padding: toRem(12),
		transition: 'all 0.3s ease',
	},

	exerciseHeader: {
		display: 'flex',
		alignItems: 'flex-start',
		gap: toRem(10),
	},

	exerciseHeaderContent: {
		flex: 1,
		minWidth: 0,
		display: 'flex',
		flexDirection: 'column',
		gap: toRem(5),
	},

	exerciseHeaderTitleRow: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(8),
		minWidth: 0,
	},

	exerciseHeaderActions: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(5),
		flexShrink: 0,
	},

	exerciseActionButton: {
		width: toRem(34),
		height: toRem(34),
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		padding: 0,
		border: 'none',
		borderRadius: toRem(11),
		backgroundColor: 'color-mix(in srgb, var(--blueLight) 10%, var(--app-card-color, #1a212a))',
		color: 'var(--blueLight)',
		fontSize: toRem(17),
		cursor: 'pointer',
		flexShrink: 0,
	},

	exerciseNumber: {
		fontSize: toRem(15),
		fontWeight: '700',
		width: toRem(22),
		height: toRem(22),
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		color: colors.accentText,
		backgroundColor: mainColor || colors.green,
		border: 'none',
		borderRadius: '50%',
		flexShrink: 0,
	},

	exerciseTitle: {
		fontSize: toRem(18),
		fontWeight: '700',
		color: 'var(--app-exercise-item-text-color, #ffffff)',
		backgroundColor: 'transparent',
		border: 'none',
		borderRadius: toRem(9),
		padding: `${toRem(5)} 0`,
		textAlign: 'left',
		flex: 1,
		minWidth: 0,
		lineHeight: 1.25,
		wordBreak: 'break-word',
		transition: 'all 0.3s ease',
		'&:hover': {
			backgroundColor: 'color-mix(in srgb, var(--app-exercise-item-color, #0e1319) 85%, var(--app-exercise-item-text-color, #ffffff))',
		},
	},

	deleteExerciseBtn: {
		backgroundColor: 'transparent',
		border: 'none',
		color: colors.red,
		fontSize: toRem(16),
		cursor: 'pointer',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: toRem(6),
		transition: 'all 0.3s ease',
		padding: toRem(15),
	},

	// ========== СТИЛИ ДЛЯ КОМПОНЕНТА WEIGHTS ==========
	exerciseCommentSection: {
		display: 'flex',
		flexDirection: 'column',
		gap: toRem(6),
		marginTop: toRem(8),
		minWidth: 0,
	},

	exerciseCommentRow: {
		display: 'flex',
		flexDirection: 'column',
		gap: toRem(8),
		backgroundColor: 'rgb(76 175 80 / 2%)',
		padding: `${toRem(10)} ${toRem(15)}`,
		borderRadius: toRem(6),
		borderLeft: `3px solid ${colors.green}`,
	},
	exerciseCommentAddRow: {
		display: 'flex',
		width: '100%',
	},
	exerciseCommentInputRow: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(8),
		width: '100%',
		minWidth: 0,
		padding: 0,
		backgroundColor: 'transparent',
		border: 'none',
	},
	exerciseCommentTitle: {
		marginBottom: toRem(4),
		fontSize: toRem(17),
		fontWeight: '600',
		color: 'var(--app-exercise-item-text-color, #ffffff)',
	},
	exerciseCommentDisplayButton: {
		background: 'transparent',
		border: 'none',
		padding: 0,
		margin: 0,
		display: 'flex',
		gap: toRem(10),
		flex: 1,
		textAlign: 'left',
		cursor: 'pointer',
	},

	exerciseCommentText: {
		fontSize: toRem(17),
		lineHeight: 1.4,
		color: 'var(--app-exercise-item-text-color, #ffffff)',
		whiteSpace: 'pre-wrap',
		wordBreak: 'break-word',
	},

	exerciseCommentPlaceholder: {
		fontSize: toRem(17),
		lineHeight: 1.4,
		color: 'var(--app-exercise-item-text-color, #ffffff)',
		opacity: 0.3,
	},

	exerciseCommentInput: {
		flex: 1,
		width: '100%',
		minWidth: 0,
		minHeight: toRem(40),
		padding: `${toRem(8)} ${toRem(11)}`,
		backgroundColor: 'var(--app-card-color, #11161d)',
		border: '1px solid var(--app-border-color, #343c47)',
		borderRadius: toRem(11),
		fontSize: toRem(16),
		lineHeight: 1.3,
		color: 'var(--app-exercise-item-text-color, #ffffff)',
		boxSizing: 'border-box',
	},

	exerciseCommentIconButton: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		width: toRem(40),
		height: toRem(40),
		border: 'none',
		borderRadius: toRem(11),
		cursor: 'pointer',
		flexShrink: 0,
	},

	exerciseCommentEditButton: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(9),
		width: '100%',
		minHeight: toRem(40),
		padding: `${toRem(6)} ${toRem(9)}`,
		color: 'var(--app-muted-text-color, #aeb8c7)',
		whiteSpace: 'nowrap',
		border: '1px dashed var(--app-border-color, #343c47)',
		borderRadius: toRem(11),
		backgroundColor: 'var(--app-card-color, #11161d)',
		cursor: 'pointer',
		textAlign: 'left',
		transition: 'border-color 0.18s ease, background-color 0.18s ease',
	},
	exerciseCommentAddIcon: {
		width: toRem(27),
		height: toRem(27),
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: toRem(8),
		backgroundColor: `color-mix(in srgb, ${mainColor || colors.green} 13%, transparent)`,
		color: 'var(--app-exercise-item-text-color, #ffffff)',
		fontSize: toRem(18),
		flexShrink: 0,
	},
	exerciseCommentAddLabel: {
		flex: 1,
		fontSize: toRem(15),
		fontWeight: 600,
	},
	exerciseCommentAddPlus: {
		color: 'var(--app-exercise-item-text-color, #ffffff)',
		fontSize: toRem(19),
		fontWeight: 400,
	},

	exerciseCommentConfirmButton: {
		backgroundColor: mainColor || colors.green,
		color: 'var(--app-accent-text-color, #11171e)',
	},

	exercisePreviousCommentRow: {
		display: 'flex',
		alignItems: 'baseline',
		gap: toRem(6),
		flexWrap: 'wrap',
		paddingLeft: toRem(60),
		paddingBottom: toRem(5),
	},

	exercisePreviousCommentText: {
		fontSize: toRem(17),
		lineHeight: 1.4,
		whiteSpace: 'pre-wrap',
		wordBreak: 'break-word',
		color: 'var(--app-exercise-item-text-color, #ffffff)',
	},

	exerciseCommentError: {
		margin: 0,
		color: colors.red,
		fontSize: toRem(15),
	},

	noWeights: {
		textAlign: 'center',
		color: 'color-mix(in srgb, var(--app-exercise-item-text-color, #ffffff) 68%, var(--app-exercise-item-color, #0e1319))',
		fontSize: toRem(17),
		padding: toRem(15),
		fontStyle: 'italic',
	},
	settingsRow: {
		display: 'flex',
		flexDirection: 'column',
		rowGap: toRem(8),
		marginTop: toRem(8),
	},

	PrevWeightBlock: {
		display: 'flex',
		alignItems: 'center',
		width: 'fit-content',
		maxWidth: '100%',
		padding: `${toRem(4)} ${toRem(8)}`,
		borderRadius: toRem(7),
		backgroundColor: 'color-mix(in srgb, var(--blueLight) 10%, var(--app-exercise-item-color, #0e1319))',
		color: 'var(--blueLight)',
		fontSize: toRem(13),
		lineHeight: 1.4,
		gap: toRem(5),
		flexWrap: 'wrap',
	},
	weightsContainer: {
		padding: 0,
		marginTop: toRem(12),
		gap: toRem(8),
	},
	weightBlock: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(7),
		minWidth: 0,
		padding: toRem(8),
		backgroundColor: 'var(--app-raised-color, #11161d)',
		border: '1px solid var(--app-border-color, #252b34)',
		borderRadius: toRem(14),
	},

	weightButton: {
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		gap: toRem(1),
		width: toRem(58),
		height: toRem(40),
		padding: toRem(3),
		border: '1px solid var(--app-border-color, #252c36)',
		borderRadius: toRem(10),
		backgroundColor: 'var(--app-card-color, #1a2028)',
		flexShrink: 0,
	},

	weightText: {
		display: 'flex',
		alignItems: 'baseline',
		gap: toRem(3),
		fontSize: toRem(17),
		fontWeight: '700',
		color: 'var(--app-exercise-item-text-color, #ffffff)',
		whiteSpace: 'nowrap',
	},

	weightUnit: {
		fontSize: toRem(12),
		fontWeight: '500',
		color: 'color-mix(in srgb, var(--app-exercise-item-text-color, #ffffff) 58%, var(--app-exercise-item-color, #0e1319))',
	},

	weightEditHint: {
		color: colors.blueLight,
		fontSize: toRem(11),
		lineHeight: 1,
	},

	deleteWeightBtn: {
		backgroundColor: colors.red,
		padding: toRem(6) + ' ' + toRem(20),
		borderRadius: toRem(10),
	},

	// ========== СТИЛИ ДЛЯ КОМПОНЕНТА REPS/SETS ==========
	setText: {
		color: 'var(--app-exercise-item-text-color, #ffffff)',
		fontSize: toRem(17),
	},
	prevWeightHeader: {
		display: 'flex',
		alignItems: 'center',
		whiteSpace: 'nowrap',
		gap: toRem(5),
	},
	PrevWeightText: {
		display: 'flex',
	},
	PrevSetText: {
	},
	prevMetaText: {
		color: 'var(--app-exercise-item-text-color, #ffffff)',
	},

	deleteBtn: {
		backgroundColor: 'transparent',
		border: 'none',
		color: colors.red,
		fontSize: toRem(15),
		cursor: 'pointer',
		width: toRem(24),
		height: toRem(24),
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: toRem(4),
		transition: 'all 0.3s ease',
		'&:hover': {
			backgroundColor: 'rgba(227, 60, 63, 0.1)',
			transform: 'scale(1.1)',
		},
	},
	repsContainer: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(8),
		flex: 1,
		minWidth: 0,
	},
	repsContainerRow: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(7),
		flexWrap: 'wrap',
	},
	setTile: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		width: toRem(40),
		height: toRem(40),
		padding: 0,
		border: '1px solid var(--app-border-color, #29313b)',
		borderRadius: toRem(10),
		backgroundColor: 'var(--app-card-color, #1a2028)',
		flexShrink: 0,
	},
	addSetBtn: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		width: toRem(40),
		height: toRem(40),
		padding: 0,
		fontSize: toRem(20),
		backgroundColor: `color-mix(in srgb, ${mainColor || colors.green} 8%, var(--app-card-color, #ffffff))`,
		cursor: 'pointer',
		transition: 'background-color 0.2s ease',
		whiteSpace: 'nowrap',
		border: toRem(1) + ' dashed ' + (mainColor || colors.green),
		borderRadius: toRem(12),
		color: mainColor || colors.green,
		flexShrink: 0,
	},
	addWeightBtn: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		minHeight: toRem(30),
		padding: `${toRem(5)} ${toRem(9)}`,
		gap: toRem(6),
		backgroundColor: 'var(--app-card-color, #1a2028)',
		border: '1px solid color-mix(in srgb, var(--orange) 65%, var(--app-border-color, #ffffff))',
		borderRadius: toRem(10),
		width: 'fit-content',
		fontSize: toRem(14),
		color: 'var(--orange)',
		fontWeight: '600',
	},
	// ========== СТИЛИ ДЛЯ КОМПОНЕНТА ADDWEIGHT ==========
	addWeightContainer: {
		padding: toRem(15),
		borderTop: `1px solid ${colors.labelBG}`,
	},

	addWeightInput: {
		width: 'calc(100% - 50px)',
		padding: `${toRem(10)} ${toRem(12)}`,
		backgroundColor: colors.control,
		border: `1px solid ${colors.inputBorder}`,
		borderRadius: toRem(6),
		fontSize: toRem(17),
		color: colors.text,
		marginRight: toRem(10),
		'&:focus': {
			outline: 'none',
			borderColor: colors.blueLight,
		},
	},

	addWeightButton: {
		backgroundColor: mainColor || colors.green,
		border: 'none',
		color: colors.accentText,
		padding: `${toRem(10)} ${toRem(16)}`,
		borderRadius: toRem(6),
		fontSize: toRem(17),
		fontWeight: '600',
		cursor: 'pointer',
		transition: 'all 0.3s ease',
		'&:hover': {
			backgroundColor: 'color-mix(in srgb, var(--green) 84%, black)',
			transform: 'translateY(-2px)',
		},
	},

	// ========== МОДАЛЬНЫЕ ОКНА (используем commonStyle) ==========


	modalButtons: {
		display: 'flex',
		gap: toRem(10),
		marginTop: toRem(20),
	},

});
