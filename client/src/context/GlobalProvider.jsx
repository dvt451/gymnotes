// context/AuthContext.js
import React, { lazy, Suspense, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from './AuthContext';
import { GlobalContext } from './GlobalContext';
import { markKnownNotificationsRead } from './notificationUtils';

const NotificationToast = lazy(() => import('../components/widgets/NotificationToast'));

const createLocalNotificationId = () => `${Date.now()}-${Math.random()}`
const APP_UI_COLORS_STORAGE_KEY = 'liftlog.app-ui-colors'
const DEFAULT_APP_UI_COLORS = {
	mainColor: '#92E33C',
	blueLight: '#00C8FF',
	orange: '#FFCC00',
	backgroundColor: '#11171e',
	labelColor: '#171c23',
	exerciseItemColor: '#0e1319',
	cardColor: '#11161d',
	raisedColor: '#1a2028',
	controlColor: '#202630',
	borderColor: '#252b34',
	textColor: '#f8fafc',
	mutedTextColor: '#aeb8c7',
	navigationColor: '#11161d',
	navigationTextColor: '#f8fafc',
}
const LIGHT_APP_UI_COLOR_DEFAULTS = {
	cardColor: '#ffffff',
	raisedColor: '#f8fafc',
	controlColor: '#f1f5f9',
	borderColor: '#dce4ef',
	textColor: '#172033',
	mutedTextColor: '#68778b',
	navigationColor: '#ffffff',
	navigationTextColor: '#172033',
}
const getAppUiColorDefaults = (background = DEFAULT_APP_UI_COLORS.backgroundColor) => (
	getRelativeLuminance(background) > 0.6
		? { ...DEFAULT_APP_UI_COLORS, ...LIGHT_APP_UI_COLOR_DEFAULTS }
		: DEFAULT_APP_UI_COLORS
)
const LEGACY_APP_UI_COLOR_KEYS = [
	'mainColor',
	'blueLight',
	'orange',
	'backgroundColor',
	'labelColor',
	'exerciseItemColor',
]
const isHexColor = (value) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value)
const getRelativeLuminance = (hexColor) => {
	const channels = hexColor.match(/\w{2}/g).map((channel) => parseInt(channel, 16) / 255)
	return channels
		.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
		.reduce((total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index], 0)
}
const getReadableTextColor = (hexColor) => getRelativeLuminance(hexColor) > 0.179 ? '#11171e' : '#f8fafc'

const readAppUiColors = () => {
	try {
		const stored = JSON.parse(localStorage.getItem(APP_UI_COLORS_STORAGE_KEY) || '{}')
		const defaults = getAppUiColorDefaults(
			isHexColor(stored.backgroundColor) ? stored.backgroundColor : undefined
		)
		return Object.fromEntries(
			Object.entries(defaults).map(([key, defaultValue]) => [
				key,
				isHexColor(stored[key]) ? stored[key] : defaultValue,
			])
		)
	} catch {
		return { ...DEFAULT_APP_UI_COLORS }
	}
}

export const GlobalProvider = ({ children }) => {
	const auth = useContext(AuthContext) || {};
	const { userToken, BASE_URL = '', user: authUser, setUser } = auth;
	const [appUiColors, setAppUiColors] = useState(readAppUiColors)
	const [mainColorOverride, setMainColorOverride] = useState(null)
	const syncedColorProfileRef = useRef('')
	const currentUserTokenRef = useRef(userToken)
	currentUserTokenRef.current = userToken
	const mainColor = mainColorOverride || appUiColors.mainColor
	const {
		blueLight,
		orange,
		backgroundColor,
		labelColor,
		exerciseItemColor,
		cardColor,
		raisedColor,
		controlColor,
		borderColor,
		textColor,
		mutedTextColor,
		navigationColor,
		navigationTextColor,
	} = appUiColors
	const labelTextColor = getReadableTextColor(labelColor)
	const exerciseItemTextColor = getReadableTextColor(exerciseItemColor)
	const accentTextColor = getReadableTextColor(mainColor)
	const blueAccentTextColor = getReadableTextColor(blueLight)
	const orangeAccentTextColor = getReadableTextColor(orange)
	const errorTextColor = getReadableTextColor('#E33C3F')
	const successTextColor = getReadableTextColor('#4CAF50')
	const toastErrorTextColor = getReadableTextColor('#f44336')
	const isLightTheme = getRelativeLuminance(backgroundColor) > 0.6
	const appTextColor = textColor
	const appMutedTextColor = mutedTextColor
	const appCardColor = cardColor
	const appRaisedColor = raisedColor
	const appControlColor = controlColor
	const appBorderColor = borderColor
	const appShadow = isLightTheme ? '0 8px 24px rgba(15, 23, 42, 0.08)' : '0 10px 28px rgba(0, 0, 0, 0.32)'
	const setMainColor = setMainColorOverride
	const [adminBarState, setAdminBarState] = useState(false)
	const [timerDisplayState, setTimerDisplayState] = useState(false)
	const [showBurgerMenu, setShowBurgerMenu] = useState(false)
	const [localNotifications, setLocalNotifications] = useState(() => {
		try {
			const storedNotifications = JSON.parse(localStorage.getItem('liftlog.notifications') || '[]');
			return Array.isArray(storedNotifications) ? storedNotifications : [];
		} catch {
			return [];
		}
	})
	const [toastNotification, setToastNotification] = useState(null)
	const dismissToast = useCallback(() => setToastNotification(null), [])
	const seenServerNotificationsRef = useRef({ token: '', ids: new Set() })
	const notificationsGenerationRef = useRef(0)
	const [notificationsRefreshVersion, setNotificationsRefreshVersion] = useState(0)
	const [serverNotificationState, setServerNotificationState] = useState({
		token: '',
		items: [],
		error: '',
	})
	const addNotification = useCallback((message, type = 'success') => {
		if (!message) return

		const notification = {
			id: createLocalNotificationId(),
			message,
			type,
			createdAt: new Date().toISOString(),
			read: false,
			server: false,
		}
		setLocalNotifications((current) => [notification, ...current].slice(0, 20))
		setToastNotification(notification)
	}, [])

	useEffect(() => {
		document.documentElement.style.setProperty('--green', mainColor)
		document.documentElement.style.setProperty('--blueLight', blueLight)
		document.documentElement.style.setProperty('--orange', orange)
		document.documentElement.style.setProperty('--app-background', backgroundColor)
		document.documentElement.style.setProperty('--app-label-color', labelColor)
		document.documentElement.style.setProperty('--app-label-text-color', labelTextColor)
		document.documentElement.style.setProperty('--app-exercise-item-color', exerciseItemColor)
		document.documentElement.style.setProperty('--app-exercise-item-text-color', exerciseItemTextColor)
		document.documentElement.style.setProperty('--app-accent-text-color', accentTextColor)
		document.documentElement.style.setProperty('--app-blue-text-color', blueAccentTextColor)
		document.documentElement.style.setProperty('--app-orange-text-color', orangeAccentTextColor)
		document.documentElement.style.setProperty('--app-error-text-color', errorTextColor)
		document.documentElement.style.setProperty('--app-success-text-color', successTextColor)
		document.documentElement.style.setProperty('--app-toast-error-text-color', toastErrorTextColor)
		document.documentElement.style.setProperty('--app-navigation-color', navigationColor)
		document.documentElement.style.setProperty('--app-navigation-text-color', navigationTextColor)
		document.documentElement.style.setProperty('--app-text-color', appTextColor)
		document.documentElement.style.setProperty('--app-muted-text-color', appMutedTextColor)
		document.documentElement.style.setProperty('--app-card-color', appCardColor)
		document.documentElement.style.setProperty('--app-raised-color', appRaisedColor)
		document.documentElement.style.setProperty('--app-control-color', appControlColor)
		document.documentElement.style.setProperty('--app-border-color', appBorderColor)
		document.documentElement.style.setProperty('--app-shadow', appShadow)
	}, [
		mainColor,
		blueLight,
		orange,
		backgroundColor,
		labelColor,
		labelTextColor,
		exerciseItemColor,
		exerciseItemTextColor,
		cardColor,
		raisedColor,
		controlColor,
		borderColor,
		textColor,
		mutedTextColor,
		navigationColor,
		navigationTextColor,
		accentTextColor,
		blueAccentTextColor,
		orangeAccentTextColor,
		errorTextColor,
		successTextColor,
		toastErrorTextColor,
		appTextColor,
		appMutedTextColor,
		appCardColor,
		appRaisedColor,
		appControlColor,
		appBorderColor,
		appShadow,
	])

	const persistProfileAppUiColors = useCallback(async (colors, token = userToken) => {
		if (!token) return;

		try {
			const response = await fetch(`${BASE_URL}/api/auth/profile`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({ appUiColors: colors }),
			});
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data.message || `Error ${response.status}`);
			}

			if (data.user && token === currentUserTokenRef.current) {
				setUser((currentUser) => ({
					...currentUser,
					user: {
						...currentUser.user,
						...data.user,
					},
				}));
			}
		} catch (error) {
			console.error('Unable to save app UI colors to profile:', error);
			addNotification('Unable to save app colors to your profile. Please try again.', 'error');
		}
	}, [BASE_URL, userToken, setUser, addNotification])

	useEffect(() => {
		const profileUser = authUser?.user;
		if (!userToken || !profileUser?.id) {
			syncedColorProfileRef.current = '';
			return;
		}

		const profileKey = `${userToken}:${profileUser.id}`;
		if (syncedColorProfileRef.current === profileKey) return;
		syncedColorProfileRef.current = profileKey;

		const profileColors = profileUser.appUiColors;
		if (profileColors && LEGACY_APP_UI_COLOR_KEYS.every(
			(key) => isHexColor(profileColors[key])
		)) {
			const hasExpandedColors = Object.keys(DEFAULT_APP_UI_COLORS).every(
				(key) => isHexColor(profileColors[key])
			);
			const defaults = getAppUiColorDefaults(profileColors.backgroundColor)
			const savedColors = Object.fromEntries(
				Object.entries(defaults).map(([key, defaultValue]) => [
					key,
					isHexColor(profileColors[key]) ? profileColors[key] : defaultValue,
				])
			);
			setAppUiColors(savedColors);
			try {
				localStorage.setItem(APP_UI_COLORS_STORAGE_KEY, JSON.stringify(savedColors));
			} catch (error) {
				console.error('Unable to cache profile app UI colors:', error);
				addNotification('Unable to save app UI settings on this device.', 'error');
			}
			if (!hasExpandedColors) {
				persistProfileAppUiColors(savedColors, userToken);
			}
			return;
		}

		persistProfileAppUiColors(appUiColors, userToken);
	}, [authUser?.user, appUiColors, userToken, BASE_URL, setUser, addNotification, persistProfileAppUiColors])

	useEffect(() => {
		localStorage.setItem(
			'liftlog.notifications',
			JSON.stringify(localNotifications.filter(({ server }) => !server))
		);
	}, [localNotifications])

	useEffect(() => {
		if (!userToken) {
			seenServerNotificationsRef.current = { token: '', ids: new Set() }
			return undefined;
		}

		let active = true;
		const generation = notificationsGenerationRef.current;
		const loadNotifications = async () => {
			const response = await fetch(`${BASE_URL}/api/notifications`, {
				headers: { Authorization: `Bearer ${userToken}` },
			});
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data.message || 'Failed to load notifications');
			}
			if (active && generation === notificationsGenerationRef.current) {
				const incomingNotifications = data.notifications || [];
				const seen = seenServerNotificationsRef.current;
				if (seen.token === userToken) {
					const newNotification = incomingNotifications.find(
						({ id, read }) => !read && !seen.ids.has(id)
					);
					if (newNotification) {
						setToastNotification(newNotification);
					}
				}
				seenServerNotificationsRef.current = {
					token: userToken,
					ids: new Set(incomingNotifications.map(({ id }) => id)),
				};
				setServerNotificationState({
					token: userToken,
					items: incomingNotifications,
					error: '',
				});
			}
		};

		loadNotifications().catch((error) => {
			console.error('Unable to load server notifications:', error);
			if (active && generation === notificationsGenerationRef.current) {
				setServerNotificationState((current) => ({
					token: userToken,
					items: current.token === userToken ? current.items : [],
					error: error.message,
				}));
			}
		});
		const intervalId = window.setInterval(() => {
			loadNotifications().catch((error) => {
				console.error('Unable to refresh server notifications:', error);
				if (active && generation === notificationsGenerationRef.current) {
					setServerNotificationState((current) => ({
						token: userToken,
						items: current.token === userToken ? current.items : [],
						error: error.message,
					}));
				}
			});
		}, 30000);

		return () => {
			active = false;
			window.clearInterval(intervalId);
		};
	}, [BASE_URL, userToken, notificationsRefreshVersion])

	const serverNotifications = serverNotificationState.token === userToken
		? serverNotificationState.items
		: [];
	const notificationsLoading = Boolean(userToken && serverNotificationState.token !== userToken);
	const notificationsError = serverNotificationState.token === userToken
		? serverNotificationState.error
		: '';
	const notifications = [...(userToken ? serverNotifications : []), ...localNotifications]
		.sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0))

	const requestNotificationChange = async (path, method = 'DELETE') => {
		const response = await fetch(`${BASE_URL}/api/notifications${path}`, {
			method,
			headers: { Authorization: `Bearer ${userToken}` },
		});
		const data = await response.json();
		if (!response.ok) {
			throw new Error(data.message || 'Failed to update notification');
		}
	}

	const saveAppUiColors = (updatedColors) => {
		try {
			localStorage.setItem(APP_UI_COLORS_STORAGE_KEY, JSON.stringify(updatedColors))
		} catch (error) {
			console.error('Unable to save app UI colors:', error)
			addNotification('Unable to save app UI settings on this device.', 'error')
		}
		setAppUiColors(updatedColors)
		setMainColorOverride(null)
		persistProfileAppUiColors(updatedColors)
	}

	const updateAppColor = (key, value) => {
		if (!Object.prototype.hasOwnProperty.call(DEFAULT_APP_UI_COLORS, key) || !isHexColor(value)) {
			addNotification('Choose a valid app color.', 'error')
			return
		}

		saveAppUiColors({ ...appUiColors, [key]: value })
	}

	const applyAppColorScheme = (colors) => {
		const colorKeys = Object.keys(DEFAULT_APP_UI_COLORS)
		if (!colorKeys.every((key) => isHexColor(colors?.[key]))) {
			addNotification('Choose a valid app color combination.', 'error')
			return
		}

		saveAppUiColors(Object.fromEntries(colorKeys.map((key) => [key, colors[key]])))
	}

	const restoreAppColors = () => {
		saveAppUiColors({ ...DEFAULT_APP_UI_COLORS })
	}

	const handleColorChange = (event) => updateAppColor('mainColor', event.target.value)

	const dismissNotification = async (notificationId) => {
		const notification = notifications.find(({ id }) => id === notificationId);
		if (notification?.server) {
			try {
				await requestNotificationChange(`/${notificationId}`);
				setServerNotificationState((current) => ({
					...current,
					items: current.items.filter(({ id }) => id !== notificationId),
				}));
			} catch (error) {
				console.error('Unable to delete notification:', error);
				addNotification('Unable to delete notification. Please try again.', 'error');
			}
			return;
		}

		setLocalNotifications((current) => current.filter(({ id }) => id !== notificationId))
	}

	const markNotificationRead = async (notificationId) => {
		const notification = notifications.find(({ id }) => id === notificationId);
		if (notification?.server) {
			try {
				await requestNotificationChange(`/${notificationId}/read`, 'PATCH');
				setServerNotificationState((current) => ({
					...current,
					items: current.items.map((item) =>
						item.id === notificationId ? { ...item, read: true } : item
					),
				}));
			} catch (error) {
				console.error('Unable to mark notification as read:', error);
				addNotification('Unable to update notification. Please try again.', 'error');
			}
			return;
		}

		setLocalNotifications((current) => current.map((item) =>
			item.id === notificationId ? { ...item, read: true } : item
		))
	}

	const markAllNotificationsRead = async () => {
		const serverIds = new Set(serverNotifications.filter(({ read }) => !read).map(({ id }) => id));
		const localIds = new Set(localNotifications.filter(({ read }) => !read).map(({ id }) => id));
		try {
			if (userToken) {
				await requestNotificationChange('/read-all', 'PATCH');
			}
			if (userToken !== currentUserTokenRef.current) return;
			if (userToken) notificationsGenerationRef.current += 1;
			setServerNotificationState((current) => ({
				...current,
				items: current.token === userToken
					? markKnownNotificationsRead(current.items, serverIds)
					: current.items,
			}));
			setLocalNotifications((current) => markKnownNotificationsRead(current, localIds));
			if (userToken) setNotificationsRefreshVersion((current) => current + 1);
		} catch (error) {
			console.error('Unable to mark all notifications as read:', error);
			if (userToken === currentUserTokenRef.current) {
				addNotification('Unable to update notifications. Please try again.', 'error');
			}
		}
	}

	const clearNotifications = async () => {
		if (userToken) {
			try {
				await requestNotificationChange('');
			} catch (error) {
				console.error('Unable to clear notifications:', error);
				addNotification('Unable to clear notifications. Please try again.', 'error');
				return;
			}
		}
		setServerNotificationState({ token: userToken || '', items: [], error: '' });
		setLocalNotifications([]);
	}

	const unreadNotificationCount = notifications.filter(({ read }) => !read).length

	return (
		<GlobalContext.Provider value={{
			mainColor,
			setMainColor,
			blueLight,
			orange,
			backgroundColor,
			labelColor,
			labelTextColor,
			exerciseItemColor,
			exerciseItemTextColor,
			cardColor,
			raisedColor,
			controlColor,
			borderColor,
			textColor,
			mutedTextColor,
			navigationColor,
			navigationTextColor,
			updateAppColor,
			applyAppColorScheme,
			restoreAppColors,
			handleColorChange,
			adminBarState,
			setAdminBarState,
			timerDisplayState,
			setTimerDisplayState,
			showBurgerMenu,
			setShowBurgerMenu,
			notifications,
			notificationsLoading,
			notificationsError,
			unreadNotificationCount,
			addNotification,
			dismissNotification,
			markNotificationRead,
			markAllNotificationsRead,
			clearNotifications,
		}}>
			{children}
			{toastNotification && (
				<Suspense fallback={null}>
					<NotificationToast
						notification={toastNotification}
						onDismiss={dismissToast}
					/>
				</Suspense>
			)}
		</GlobalContext.Provider>
	);
};
