import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import './notificationToast.css'

export default function NotificationToast({ notification, onDismiss }) {
	useEffect(() => {
		if (!notification) return undefined

		const timeoutId = window.setTimeout(onDismiss, 5000)
		return () => window.clearTimeout(timeoutId)
	}, [notification, onDismiss])

	if (!notification) return null

	return (
		<aside className="notification-toast" role="status" aria-live="polite">
			<div className="notification-toast-heading">
				<strong>New notification</strong>
				<button type="button" onClick={onDismiss} aria-label="Dismiss notification">
					×
				</button>
			</div>
			<p>{notification.message}</p>
			<Link to="/notifications" onClick={onDismiss}>
				View notifications
			</Link>
		</aside>
	)
}
