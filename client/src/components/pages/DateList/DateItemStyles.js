// DateItemStyles.js (дополнительный файл для стилей DateItem)
import { colors, toRem } from '../../../styles/commonStyle';

export const dateItemStyles = {



	// Стиль для сегодняшней даты
	todayHighlight: {
		backgroundColor: colors.blueLight,
	},

	// Текст даты
	dateText: {
		fontSize: toRem(18),
		color: 'var(--app-label-text-color, #ffffff)',
		letterSpacing: '1px',
	},

	// Стиль для текста сегодняшней даты
	todayText: {
		fontWeight: 'bold',
	},

	// Кнопка удаления
	deleteButton: {
		backgroundColor: colors.red,
		paddingInline: toRem(20),
		display: 'block',
	},

	// Текст кнопки удаления
	deleteIcon: {
		// color: colors.red,
		fontSize: toRem(16),
	},

	// Бейдж "Сегодня"
	todayBadge: {
		fontSize: toRem(12),
		fontWeight: 'bold',
		padding: `${toRem(2)} ${toRem(8)}`,
		backgroundColor: colors.card,
		color: colors.text,
		borderRadius: toRem(4),
		marginLeft: toRem(10),
	},

	// Счетчик упражнений (если нужно добавить)
	exercisesCount: {
		fontSize: toRem(14),
		color: colors.blueLight,
		opacity: 0.8,
		marginLeft: 'auto',
		marginRight: toRem(15),
		fontStyle: 'italic',
	},
};