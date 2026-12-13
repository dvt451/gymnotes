// context/AuthContext.js
import React, { lazy, Suspense, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from './AuthContext';
import { GlobalContext } from './GlobalContext';

const NotificationToast = lazy(() => import('../components/widgets/NotificationToast'));

const createLocalNotificationId = () => `${Date.now()}-${Math.random()}`
const APP_UI_COLORS_STORAGE_KEY = 'liftlog.app-ui-colors'
const DEFAULT_APP_UI_COLORS = {
	mainColor: '#92E33C',
	blueLight: '#00C8FF',
	orange: '#FFCC00',
	backgroundColor: '#11171e',
}
const isHexColor = (value) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value)

const readAppUiColors = () => {
	try {
		const stored = JSON.parse(localStorage.getItem(APP_UI_COLORS_STORAGE_KEY) || '{}')
		return Object.fromEntries(
			Object.entries(DEFAULT_APP_UI_COLORS).map(([key, defaultValue]) => [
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
	const { userToken, BASE_URL = '' } = auth;
	const [appUiColors, setAppUiColors] = useState(readAppUiColors)
	const [mainColorOverride, setMainColorOverride] = useState(null)
	const mainColor = mainColorOverride || appUiColors.mainColor
	const { blueLight, orange, backgroundColor } = appUiColors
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
	const [serverNotificationState, setServerNotificationState] = useState({
		token: '',
		items: [],
		error: '',
	})

	useEffect(() => {
		document.documentElement.style.setProperty('--green', mainColor)
		document.documentElement.style.setProperty('--blueLight', blueLight)
		document.documentElement.style.setProperty('--orange', orange)
		document.documentElement.style.setProperty('--app-background', backgroundColor)
	}, [mainColor, blueLight, orange, backgroundColor])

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
		const loadNotifications = async () => {
			const response = await fetch(`${BASE_URL}/api/notifications`, {
				headers: { Authorization: `Bearer ${userToken}` },
			});
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data.message || 'Failed to load notifications');
			}
			if (active) {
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
			if (active) {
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
				if (active) {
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
	}, [BASE_URL, userToken])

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

	const addNotification = (message, type = 'success') => {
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
		const defaultColors = { ...DEFAULT_APP_UI_COLORS }
		try {
			localStorage.setItem(APP_UI_COLORS_STORAGE_KEY, JSON.stringify(defaultColors))
		} catch (error) {
			console.error('Unable to restore app UI colors:', error)
			addNotification('Unable to save restored app UI settings on this device.', 'error')
		}
		setAppUiColors(defaultColors)
		setMainColorOverride(null)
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
		try {
			if (userToken) {
				await requestNotificationChange('/read-all', 'PATCH');
			}
			setServerNotificationState((current) => ({
				...current,
				items: current.items.map((notification) => ({ ...notification, read: true })),
			}));
			setLocalNotifications((current) => current.map((notification) => ({ ...notification, read: true })));
		} catch (error) {
			console.error('Unable to mark all notifications as read:', error);
			addNotification('Unable to update notifications. Please try again.', 'error');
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
