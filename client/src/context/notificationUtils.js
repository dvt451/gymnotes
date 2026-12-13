export const markKnownNotificationsRead = (notifications, ids) =>
	notifications.map((notification) =>
		ids.has(notification.id) ? { ...notification, read: true } : notification
	);
