import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { GlobalContext } from '../../context/GlobalContext'
import { headerStyle } from './headerStyle'

const formatNotificationDate = (value) => {
	if (!value) return ''

	const date = new Date(value)
	if (Number.isNaN(date.getTime())) return ''

	return new Intl.DateTimeFormat(undefined, {
		dateStyle: 'short',
		timeStyle: 'short',
	}).format(date)
}

export default function NotificationPopover({ onClose, onNavigate }) {
	const {
		notifications,
		notificationsLoading,
		notificationsError,
		unreadNotificationCount,
		markNotificationRead,
	} = useContext(GlobalContext)
	const recentNotifications = notifications.slice(0, 5)

	return (
		<div
			id="notification-popover"
			role="dialog"
			aria-label="Recent notifications"
			style={headerStyle.notificationPopover}
		>
			<div style={headerStyle.notificationPopoverHeading}>
				<strong>Recent notifications</strong>
				<span style={headerStyle.notificationPopoverCount}>{unreadNotificationCount} unread</span>
			</div>
			{notificationsError && (
				<p role="alert" style={headerStyle.notificationPopoverError}>
					Unable to refresh notifications: {notificationsError}
				</p>
			)}
			{recentNotifications.length > 0 ? (
				<div style={headerStyle.notificationPopoverList}>
					{recentNotifications.map((notification) => {
						const Item = notification.read ? 'div' : 'button'
						return (
							<Item
								key={notification.id}
								{...(notification.read ? {} : { type: 'button', onClick: () => markNotificationRead(notification.id) })}
								style={{ ...headerStyle.notificationPopoverItem, cursor: notification.read ? 'default' : 'pointer' }}
							>
								<span style={headerStyle.notificationPopoverDate}>
									{formatNotificationDate(notification.createdAt)}
								</span>
								<span style={headerStyle.notificationPopoverMessage}>
									{notification.message}
								</span>
							</Item>
						)
					})}
				</div>
			) : (
				<p style={headerStyle.notificationPopoverEmpty}>
					{notificationsLoading ? 'Loading notifications...' : 'No notifications yet.'}
				</p>
			)}
			<Link
				to="/notifications"
				style={headerStyle.notificationPopoverLink}
				onClick={() => {
					onClose()
					onNavigate()
				}}
			>
				View all notifications
			</Link>
		</div>
	)
}
