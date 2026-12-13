// TemplatesStyles.js
import { colors, toRem } from '../../../../styles/commonStyle';

export const createTemplatesStyles = (mainColor) => ({
	// Основной контейнер
	container: {
		marginTop: toRem(10),
		marginBottom: toRem(30),
		borderRadius: toRem(12),
	},

	// Хедер шаблонов
	header: {
		display: 'flex',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: toRem(5),
	},

	// Заголовок шаблонов
	title: {
		fontSize: toRem(18),
		fontWeight: '600',
		color: colors.text,
		backgroundColor: 'transparent',
		border: 'none',
		cursor: 'pointer',
		padding: toRem(8) + ' ' + toRem(12) + ' ' + toRem(8) + ' ' + toRem(0),
		borderRadius: toRem(8),
		transition: 'all 0.3s ease',
		display: 'flex',
		alignItems: 'center',
		gap: toRem(10),
		width: '100%',
	},

	// Кнопка редактирования
	editButton: {
		backgroundColor: 'transparent',
		border: 'none',
		color: colors.green,
		fontSize: toRem(14),
		cursor: 'pointer',
		padding: `${toRem(6)} ${toRem(12)}`,
		borderRadius: toRem(6),
		transition: 'all 0.3s ease',
		display: 'flex',
		alignItems: 'center',
		gap: toRem(5),
	},
	editButtonEditing: {
		backgroundColor: colors.green,
		color: colors.accentText,
		opacity: 1,
		fontWeight: 'bold',
	},

	// Блок со списком шаблонов
	templateListBlock: {
		animation: 'fadeIn 0.3s ease',
	},
	templateBody: {
		display: 'flex',
		gap: toRem(10),
	},

	// Список шаблонов
	templateList: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(10),
		overflowX: 'auto',
		width: '100%',
	},


	// Элемент шаблона
	templateItem: {
		backgroundColor: colors.raised,
		border: '1px solid' + colors.gray,
		color: colors.text,
		padding: `${toRem(10)} ${toRem(14)}`,
		borderRadius: toRem(15),
		fontSize: toRem(14),
		cursor: 'pointer',
		transition: 'all 0.3s ease',
		textAlign: 'center',
	},

	// Стиль для режима редактирования
	templateItemEditing: {
		backgroundColor: 'color-mix(in srgb, var(--orange) 10%, transparent)',
		border: `1px dashed ${colors.orange}`,
		'&:hover': {
			backgroundColor: 'color-mix(in srgb, var(--orange) 20%, transparent)',
		},
	},

	// Кнопка добавления шаблона
	templateAddButton: {
		backgroundColor: colors.raised,
		color: colors.text,
		border: toRem(1) + ' solid' + colors.gray,
		padding: `${toRem(10)} ${toRem(16)}`,
		borderRadius: toRem(15),
		fontSize: toRem(16),
		fontWeight: 'bold',
		cursor: 'pointer',
		marginTop: toRem(5),
		transition: 'all 0.3s ease',
		whiteSpace: 'nowrap',
	},

	// Контент модального окна
	modalContent: {
		backgroundColor: colors.card,
		border: `1px solid color-mix(in srgb, ${colors.blueLight} 25%, ${colors.border})`,
		maxWidth: toRem(1200),
		maxHeight: 'calc(100dvh - 24px)',
	},

	modalContentLayer: {
		backgroundColor: colors.card,
	},

	modalContentContainer: {
		backgroundColor: 'transparent',
		padding: `0 ${toRem(18)} ${toRem(18)}`,
		gap: toRem(14),
	},

	modalTitle: {
		margin: 0,
		color: colors.text,
		fontSize: toRem(20),
		fontWeight: 'bold',
		lineHeight: 1.2,
		textAlign: 'left',
	},

	modalHeader: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(12),
		minWidth: 0,
		padding: toRem(12),
		border: `1px solid ${colors.border}`,
		borderRadius: toRem(16),
		backgroundColor: colors.raised,
	},

	modalHeaderIcon: {
		display: 'grid',
		width: toRem(42),
		height: toRem(42),
		flex: `0 0 ${toRem(42)}`,
		placeItems: 'center',
		borderRadius: toRem(13),
		backgroundColor: `color-mix(in srgb, ${mainColor || colors.green} 16%, ${colors.card})`,
		color: mainColor || colors.green,
		fontSize: toRem(18),
	},

	modalHeaderCopy: {
		display: 'grid',
		minWidth: 0,
		gap: toRem(3),
	},

	modalEyebrow: {
		color: colors.mutedText,
		fontSize: toRem(10),
		fontWeight: 700,
		letterSpacing: '0.08em',
		textTransform: 'uppercase',
	},

	modalDescription: {
		margin: 0,
		color: colors.mutedText,
		fontSize: toRem(12),
		lineHeight: 1.35,
	},

	modalForm: {
		display: 'grid',
		gap: toRem(12),
	},

	modalField: {
		display: 'grid',
		gap: toRem(6),
	},

	modalFieldLabel: {
		color: colors.mutedText,
		fontSize: toRem(12),
		fontWeight: 650,
	},

	modalSection: {
		padding: toRem(12),
		border: `1px solid ${colors.border}`,
		borderRadius: toRem(16),
		backgroundColor: colors.raised,
	},

	modalSectionHeader: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: toRem(10),
	},

	modalSectionTitle: {
		margin: 0,
		color: colors.text,
		fontSize: toRem(14),
		fontWeight: 700,
	},

	modalSectionCount: {
		padding: `${toRem(4)} ${toRem(8)}`,
		border: `1px solid ${colors.border}`,
		borderRadius: '999px',
		backgroundColor: colors.control,
		color: colors.mutedText,
		fontSize: toRem(10),
		fontWeight: 600,
		whiteSpace: 'nowrap',
	},

	modalLibraryList: {
		display: 'grid',
		gap: toRem(7),
		maxHeight: 'min(28vh, 220px)',
		marginTop: toRem(10),
		overflowY: 'auto',
		overscrollBehavior: 'contain',
		paddingRight: toRem(2),
	},

	modalLibraryButton: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(9),
		width: '100%',
		minHeight: toRem(44),
		padding: `${toRem(9)} ${toRem(12)}`,
		border: `1px solid ${colors.border}`,
		borderRadius: toRem(12),
		backgroundColor: 'var(--app-exercise-item-color, #0e1319)',
		color: colors.exerciseText,
		fontSize: toRem(13),
		fontWeight: 600,
		textAlign: 'left',
		cursor: 'pointer',
	},

	modalLibraryButtonIcon: {
		flexShrink: 0,
		color: mainColor || colors.green,
		fontSize: toRem(14),
	},

	modalEmptyState: {
		margin: `${toRem(10)} 0 0`,
		padding: `${toRem(16)} ${toRem(10)}`,
		border: `1px dashed ${colors.border}`,
		borderRadius: toRem(12),
		color: colors.mutedText,
		fontSize: toRem(12),
		textAlign: 'center',
	},

	templateExerciseList: {
		display: 'grid',
		gap: toRem(10),
		padding: toRem(12),
		border: `1px solid ${colors.border}`,
		borderRadius: toRem(16),
		backgroundColor: colors.raised,
	},

	templateExerciseListHeader: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: toRem(10),
	},

	templateExerciseRow: {
		display: 'flex',
		alignItems: 'center',
		gap: toRem(9),
		minHeight: toRem(48),
		padding: `${toRem(7)} ${toRem(8)}`,
		border: `1px solid ${colors.border}`,
		borderRadius: toRem(13),
		backgroundColor: 'var(--app-exercise-item-color, #0e1319)',
		color: colors.exerciseText,
	},

	templateExerciseIndex: {
		display: 'grid',
		width: toRem(26),
		height: toRem(26),
		flex: `0 0 ${toRem(26)}`,
		placeItems: 'center',
		borderRadius: '50%',
		backgroundColor: mainColor || colors.green,
		color: colors.accentText,
		fontSize: toRem(11),
		fontWeight: 700,
	},

	templateExerciseName: {
		flex: 1,
		minWidth: 0,
		overflow: 'hidden',
		color: colors.exerciseText,
		fontSize: toRem(13),
		fontWeight: 650,
		textOverflow: 'ellipsis',
		whiteSpace: 'nowrap',
	},

	templateExerciseActions: {
		display: 'flex',
		flexShrink: 0,
		gap: toRem(5),
	},

	templateExerciseAction: {
		display: 'grid',
		width: toRem(34),
		height: toRem(34),
		placeItems: 'center',
		border: `1px solid ${colors.border}`,
		borderRadius: toRem(10),
		backgroundColor: colors.control,
		color: colors.text,
		cursor: 'pointer',
	},

	templateExerciseActionDanger: {
		color: colors.red,
	},

	modalActionButton: {
		minHeight: toRem(44),
		flex: '1 1 100px',
		padding: `${toRem(10)} ${toRem(12)}`,
		borderRadius: toRem(12),
		fontSize: toRem(13),
		fontWeight: 700,
		cursor: 'pointer',
	},

	// Поля ввода
	borderStyle: {
		borderBottom: `1px solid ${colors.popupBorderColor}`,
	},

	addExerciseButton: {
		backgroundColor: colors.blueLight,
		border: 'none',
		color: colors.blueText,
		width: toRem(40),
		height: toRem(40),
		borderRadius: toRem(8),
		fontSize: toRem(18),
		cursor: 'pointer',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		transition: 'all 0.3s ease',
		'&:hover': {
			backgroundColor: 'color-mix(in srgb, var(--blueLight) 90%, black)',
			transform: 'scale(1.1)',
		},
	},

	exerciseName: {
		color: colors.text,
		fontSize: toRem(14),
		fontWeight: '500',
	},

	// ========== КНОПКИ МОДАЛЬНЫХ ОКОН ==========

	// Контейнер для кнопок (горизонтальный)
	modalButtonsHorizontal: {
		display: 'flex',
		flexWrap: 'wrap',
		justifyContent: 'space-between',
		gap: toRem(8),
		marginTop: toRem(2),
	},

	// Кнопка сохранения
	saveButton: {
		backgroundColor: mainColor || colors.green,
		color: colors.accentText,
		flex: 1,
		fontSize: toRem(16),
		fontWeight: 'bold',
		transition: 'all 0.3s ease',
		'&:hover': {
			backgroundColor: 'color-mix(in srgb, var(--green) 84%, black)',
			transform: 'translateY(-2px)',
		},
	},

	// Кнопка отмены
	cancelButton: {
		backgroundColor: colors.orange,
		color: colors.orangeText,
		flex: 1,
		fontSize: toRem(16),
		fontWeight: 'bold',
		transition: 'all 0.3s ease',
		'&:hover': {
			backgroundColor: 'color-mix(in srgb, var(--orange) 84%, black)',
			transform: 'translateY(-2px)',
		},
	},

	// Кнопка удаления
	deleteButton: {
		backgroundColor: colors.red,
		flex: 1,
		fontSize: toRem(16),
		fontWeight: 'bold',
		transition: 'all 0.3s ease',
		'&:hover': {
			backgroundColor: 'color-mix(in srgb, #E33C3F 84%, black)',
			transform: 'translateY(-2px)',
		},
	},
	notification: {
		position: 'fixed',
		top: '80px',
		right: '20px',
		backgroundColor: colors.green,
		color: colors.accentText,
		padding: '15px 20px',
		borderRadius: '8px',
		boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
		zIndex: 9999,
		maxWidth: '400px',
		transition: 'transform 0.3s ease-in-out',
		display: 'flex',
		alignItems: 'center',
		gap: '10px',
	},
	notificationError: {
		backgroundColor: colors.red,
	},
	notificationIcon: {
		fontSize: '20px',
	},
	notificationMessage: {
		fontSize: '14px',
		fontWeight: '500',
	}
});