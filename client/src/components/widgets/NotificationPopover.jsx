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
		unreadNotificationCount,
		markNotificationRead,
	} = useContext(GlobalContext)
	const newNotifications = notifications.filter(({ read }) => !read).slice(0, 5)

	return (
		<div
			id="notification-popover"
			role="dialog"
			aria-label="Recent notifications"
			style={headerStyle.notificationPopover}
		>
			<div style={headerStyle.notificationPopoverHeading}>
				<strong>New notifications</strong>
				<span>{unreadNotificationCount}</span>
			</div>
			{newNotifications.length > 0 ? (
				<div style={headerStyle.notificationPopoverList}>
					{newNotifications.map((notification) => (
						<button
							key={notification.id}
							type="button"
							style={headerStyle.notificationPopoverItem}
							onClick={() => markNotificationRead(notification.id)}
						>
							<span style={headerStyle.notificationPopoverDate}>
								{formatNotificationDate(notification.createdAt)}
							</span>
							<span style={headerStyle.notificationPopoverMessage}>
								{notification.message}
							</span>
						</button>
					))}
				</div>
			) : (
				<p style={headerStyle.notificationPopoverEmpty}>
					{notificationsLoading ? 'Loading notifications...' : "You're all caught up."}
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
