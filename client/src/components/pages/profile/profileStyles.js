import { colors, toRem } from "../../../styles/commonStyle";


export const createProfileStyles = (mainColor) => ({
	profileSection: {
		width: '100%',
		margin: '0 auto 30px',
		padding: '18px 22px 120px',
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'stretch',
		gap: toRem(20),
	},
	editSection: {
		marginBottom: '25px',
	},
	inputGroup: {
		marginBottom: '20px',
	},
	label: {
		display: 'block',
		marginBottom: '8px',
		fontSize: '17px',
		color: colors.mutedText,
		fontWeight: '500',
	},
	input: {
		width: '100%',
		padding: '5px 10px',
		borderRadius: '5px',
		fontSize: '18px',
		boxSizing: 'border-box',
		transition: 'border-color 0.2s',
		color: colors.text,
		backgroundColor: colors.control,
		border: `1px solid ${colors.border}`,
	},
	inputFocus: {
		borderColor: colors.blueLight,
		outline: 'none',
	},
	buttonGroup: {
		display: 'flex',
		gap: '10px',
		marginTop: '20px',
	},
	saveButton: {
		flex: 1,
		padding: '12px',
		backgroundColor: mainColor || colors.green,
		color: colors.accentText,
		border: 'none',
		borderRadius: '8px',
		fontSize: '18px',
		fontWeight: '600',
		cursor: 'pointer',
		transition: 'background-color 0.2s',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		gap: '8px',
	},
	saveButtonDisabled: {
		backgroundColor: colors.control,
		color: colors.mutedText,
		cursor: 'not-allowed',
	},
	infoSection: {
		marginBottom: '25px',
	},
	infoList: {
		display: 'flex',
		flexDirection: 'column',
		gap: '5px',
	},
	infoRow: {
		display: 'flex',
		alignItems: 'center',
		gap: '10px',
	},
	infoLabel: {
		fontSize: '18px',
		color: colors.text,
		fontWeight: 'bold',
	},
	infoValue: {
		fontSize: '16px',
		color: colors.text,
		fontWeight: '600',
	},
	editButtonHover: {
		backgroundColor: mainColor || colors.green,
		color: colors.accentText,
	},
	logoutButton: {
		width: '100%',
		padding: '12px',
		backgroundColor: colors.red,
		color: 'var(--app-error-text-color, #11171e)',
		border: 'none',
		borderRadius: '8px',
		fontSize: '18px',
		fontWeight: '600',
		cursor: 'pointer',
		transition: 'background-color 0.2s',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		gap: '8px',
	},
	logoutButtonHover: {
		backgroundColor: colors.red,
	},
	infoEditRow: {
		display: 'flex',
		alignItems: 'center',
		gap: '8px',
		width: '100%',
	},

	submitButton: {
		backgroundColor: mainColor || colors.green,
		color: colors.accentText,
		border: 'none',
		borderRadius: '4px',
		padding: '8px 12px',
		cursor: 'pointer',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
	},

	cancelButton: {
		backgroundColor: colors.red,
		color: 'var(--app-error-text-color, #11171e)',
		border: 'none',
		borderRadius: '4px',
		padding: '8px 12px',
		cursor: 'pointer',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
	},

	editButton: {
		backgroundColor: 'transparent',
		border: 'none',
		cursor: 'pointer',
		padding: '5px',
	},
	checkBox: {
		width: toRem(34),
		height: toRem(18),
		borderRadius: toRem(30),
		borderColor: colors.border,
		borderWidth: toRem(1),
		borderStyle: 'solid',
		backgroundColor: colors.control,
		display: 'flex',
		alignItems: 'center',
		transition: 'all 0.3s ease 0s',
		position: 'relative',
	},
	checkBoxDott: {
		display: 'block',
		width: toRem(14),
		height: toRem(14),
		borderRadius: '50%',
		backgroundColor: colors.card,
		transition: 'all 0.3s ease 0s',
		position: 'absolute',
		top: toRem(1),
		left: toRem(1),
	},
	checkBoxChecked: {
		justifyContent: 'flex-end',
		borderColor: mainColor || colors.green,
		backgroundColor: colors.labelBG,
	},
	checkBoxDottChecked: {
		left: toRem(17),
		backgroundColor: mainColor || colors.green,
		color: colors.accentText,
	},


	colorInput: {
		width: '50px',
		height: '30px',
		border: `2px solid ${colors.border}`,
		borderRadius: '6px',
		cursor: 'pointer',
		padding: '2px',
		backgroundColor: 'transparent',

		// Убираем стандартные стили для Webkit
		WebkitAppearance: 'none',
		MozAppearance: 'none',
		appearance: 'none',

		// Стили для Webkit браузеров (Chrome, Safari, Edge)
		'&::-webkit-color-swatch-wrapper': {
			padding: 0,
		},

		'&::-webkit-color-swatch': {
			border: 'none',
			borderRadius: '4px',
		},

		// Стили для Firefox
		'&::-moz-color-swatch': {
			border: 'none',
			borderRadius: '4px',
		},

		// Hover эффект
		'&:hover': {
			borderColor: colors.orange,
			transform: 'scale(1.05)',
			transition: 'all 0.2s',
		},

		// Focus эффект
		'&:focus': {
			outline: 'none',
			borderColor: colors.orange,
			boxShadow: `0 0 0 2px color-mix(in srgb, ${colors.orange} 30%, transparent)`,
		}
	},

	// Альтернативный большой color input
	colorInputLarge: {
		width: toRem(50),
		height: '40px',
		cursor: 'pointer',
		padding: '0',
		margin: '0',
		backgroundColor: 'transparent',
	},

	// Стили для отображения выбранного цвета
	colorPreview: {
		width: '30px',
		height: '30px',
		borderRadius: '6px',
		border: `2px solid ${colors.border}`,
		marginLeft: '10px',
	},

	// Стили для цветовой палитры
	colorPalette: {
		display: 'flex',
		gap: '8px',
		flexWrap: 'wrap',
		marginTop: '10px',
	},

	colorPaletteItem: {
		width: '30px',
		height: '30px',
		borderRadius: '6px',
		border: '2px solid transparent',
		cursor: 'pointer',
		transition: 'transform 0.2s, border-color 0.2s',

		'&:hover': {
			transform: 'scale(1.1)',
			borderColor: mainColor || colors.green,
		},

		'&.selected': {
			borderColor: colors.orange,
			boxShadow: `0 0 0 2px color-mix(in srgb, ${colors.orange} 30%, transparent)`,
		}
	},
});