import { colors, toRem } from '../../styles/commonStyle';

export const createFooterStyle = (mainColor) => ({
	footer: {
		position: 'fixed',
		bottom: `calc(${toRem(10)} + env(safe-area-inset-bottom, 0px))`,
		left: 0,
		zIndex: 100,
		width: '100%',
	},
	footerContainer: {
		width: `min(calc(100% - ${toRem(24)}), ${toRem(1200)})`,
		margin: '0 auto',
		border: '1px solid var(--app-border-color, color-mix(in srgb, var(--green) 28%, transparent))',
		backgroundColor: 'color-mix(in srgb, var(--app-navigation-color, var(--app-card-color, #050a07)) 94%, transparent)',
		color: 'var(--app-navigation-text-color, var(--app-text-color, #f8fafc))',
		padding: `${toRem(10)} ${toRem(14)}`,
		borderRadius: toRem(30),
		boxShadow: 'var(--app-shadow, 0 12px 34px rgba(0, 0, 0, 0.62))',
		backdropFilter: 'blur(18px)',
	},
	linkList: {
		display: 'flex',
		justifyContent: 'space-around',
		gap: toRem(10),
	},
	footerLink: {
		position: 'relative',
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		gap: toRem(3),
		flex: 1,
		color: 'var(--app-navigation-text-color, var(--app-text-color, #f8fafc))',
		textAlign: 'center',
		padding: `${toRem(5)} ${toRem(2)} ${toRem(9)}`,
		borderRadius: toRem(12),
	},
	footerLinkIcon: {
		fontSize: toRem(26),
	},
	footerLinkText: {
		fontSize: toRem(11),
		lineHeight: 1.2,
	},
	footerActiveIndicator: {
		position: 'absolute',
		bottom: 0,
		left: '12%',
		width: '76%',
		height: toRem(4),
		borderRadius: toRem(4),
		backgroundColor: mainColor || colors.green,
	},
	footerLinkTextActive: {

	},
	footerLinkTextIconActive: {

	},
	footerLinkActive: {
		color: mainColor || colors.green,
	},
	footerLinkDott: {
		backgroundColor: 'var(--app-text-color, #fff)',
		width: toRem(10),
		height: toRem(10),
		borderRadius: '50%',
	}
});
