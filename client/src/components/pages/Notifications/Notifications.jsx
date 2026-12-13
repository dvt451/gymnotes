import React, { useContext } from 'react';
import { FaBell, FaBullhorn, FaBullseye, FaCheck, FaCheckCircle, FaDumbbell, FaExclamationCircle, FaTrash } from 'react-icons/fa';
import { GlobalContext } from '../../../context/GlobalContext';
import Header from '../../widgets/Header';
import Footer from '../../widgets/Footer';
import './notifications.css';

const notificationMetadata = {
	update: { label: 'App Updates', Icon: FaBullhorn, color: 'var(--blueLight)' },
	weight: { label: 'Workout', Icon: FaDumbbell, color: 'var(--green)' },
	goal: { label: 'Goal achieved', Icon: FaBullseye, color: 'var(--orange)' },
	info: { label: 'Information', Icon: FaBell, color: 'var(--blueLight)' },
	success: { label: 'Update', Icon: FaCheckCircle, color: 'var(--green)' },
	error: { label: 'Important', Icon: FaExclamationCircle, color: '#f16c62' },
};

const formatDate = (value) => {
	if (!value) return '';

	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return '';

	return new Intl.DateTimeFormat(undefined, {
		dateStyle: 'medium',
		timeStyle: 'short',
	}).format(date);
};

export default function Notifications() {
	const {
		notifications,
		notificationsLoading,
		notificationsError,
		unreadNotificationCount,
		markAllNotificationsRead,
		markNotificationRead,
		dismissNotification,
		clearNotifications,
	} = useContext(GlobalContext);
	const unread = notifications.filter(({ read }) => !read);
	const read = notifications.filter(({ read }) => read);

	const renderNotification = (notification) => {
		const { label, Icon, color } =
			notificationMetadata[notification.type] || notificationMetadata.info;

		return (
			<article
				className={`notification-card${notification.read ? ' is-read' : ''}`}
				key={notification.id}
			>
				<div className="notification-card-icon" style={{ color }}>
					<Icon aria-hidden="true" />
				</div>
				<div className="notification-card-content">
					<div className="notification-card-heading">
						<span className="notification-category" style={{ color }}>{label}</span>
						{notification.createdAt && (
							<time dateTime={notification.createdAt}>{formatDate(notification.createdAt)}</time>
						)}
					</div>
					<p>{notification.message}</p>
				</div>
				<div className="notification-card-actions">
					{!notification.read && (
						<button
							type="button"
							aria-label="Mark notification as read"
							title="Mark as read"
							onClick={() => markNotificationRead(notification.id)}
						>
							<FaCheck aria-hidden="true" />
						</button>
					)}
					<button
						type="button"
						aria-label="Delete notification"
						title="Delete"
						onClick={() => dismissNotification(notification.id)}
					>
						<FaTrash aria-hidden="true" />
					</button>
				</div>
			</article>
		);
	};

	return (
		<div className="notifications-page-shell">
			<Header />
			<main className="notifications-page">
				<header className="notifications-page-heading">
					<div>
						<p className="notifications-eyebrow">Updates and activity</p>
						<h2>Notifications</h2>
						<p>App news, workout records, and goal achievements.</p>
					</div>
					<div className="notifications-page-actions">
						{unreadNotificationCount > 0 && (
							<button type="button" className="notification-secondary-button" onClick={markAllNotificationsRead}>
								Mark all as read
							</button>
						)}
						{notifications.length > 0 && (
							<button type="button" className="notification-secondary-button" onClick={clearNotifications}>
								Clear all
							</button>
						)}
					</div>
				</header>

				{notificationsError && (
					<p className="notifications-error" role="alert">
						Unable to refresh notifications: {notificationsError}
					</p>
				)}

				{unread.length > 0 && (
					<section className="notification-group" aria-labelledby="unread-notifications-title">
						<h3 id="unread-notifications-title">Unread <span>{unread.length}</span></h3>
						<div className="notification-list">{unread.map(renderNotification)}</div>
					</section>
				)}

				{read.length > 0 && (
					<section className="notification-group" aria-labelledby="read-notifications-title">
						<h3 id="read-notifications-title">Read <span>{read.length}</span></h3>
						<div className="notification-list">{read.map(renderNotification)}</div>
					</section>
				)}

				{notifications.length === 0 && (
					<div className="notifications-empty-state">
						{notificationsLoading ? 'Loading notifications...' : "You're all caught up."}
					</div>
				)}
			</main>
			<Footer />
		</div>
	);
}
