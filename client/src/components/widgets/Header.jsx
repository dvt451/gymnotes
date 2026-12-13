import React, { lazy, Suspense, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import PWAInstallButton from './PWAInstallButton';
import { headerStyle } from './headerStyle';
import BurgerButton from './BurgerButton';
import BurgerMenu from './BurgerMenu';
import { GlobalContext } from '../../context/GlobalContext';
import { FaBell, FaRegUserCircle } from 'react-icons/fa';
import { FiArrowLeft } from 'react-icons/fi';

const NotificationPopover = lazy(() => import('./NotificationPopover'));

export default function Header() {
	const { user = {} } = useContext(AuthContext);
	const {
		unreadNotificationCount,
		markAllNotificationsRead,
		setShowBurgerMenu,
	} = useContext(GlobalContext);
	const location = useLocation();
	const navigate = useNavigate();
	const [isNotificationPopoverOpen, setIsNotificationPopoverOpen] = useState(false)
	const notificationPopoverRef = useRef(null)
	const burgerButtonRef = useRef(null)
	const theUser = user.user || {};
	const showBackButton = !['/home', '/profile', '/progress'].includes(location.pathname);

	useEffect(() => {
		if (!isNotificationPopoverOpen) return undefined

		const closeOnOutsideClick = (event) => {
			if (!notificationPopoverRef.current?.contains(event.target)) {
				setIsNotificationPopoverOpen(false)
			}
		}
		const closeOnEscape = (event) => {
			if (event.key === 'Escape') setIsNotificationPopoverOpen(false)
		}

		document.addEventListener('pointerdown', closeOnOutsideClick)
		document.addEventListener('keydown', closeOnEscape)
		return () => {
			document.removeEventListener('pointerdown', closeOnOutsideClick)
			document.removeEventListener('keydown', closeOnEscape)
		}
	}, [isNotificationPopoverOpen])

	const handleGoBack = () => {
		if (window.history.state?.idx > 0) {
			navigate(-1)
			return
		}

		navigate('/home', { replace: true })
	};

	return (
		<header style={headerStyle.header}>
			<BurgerMenu triggerRef={burgerButtonRef} />
			<div style={headerStyle.mainRow}>
				<div style={headerStyle.identityGroup}>
					{showBackButton && (
						<button
							type="button"
							onClick={handleGoBack}
							style={headerStyle.backButton}
							aria-label={window.history.state?.idx > 0 ? 'Go back' : 'Go to home'}
						>
							<FiArrowLeft aria-hidden="true" />
						</button>
					)}

					<div style={headerStyle.user}>
						<Link
							to="/home"
							style={headerStyle.avatar}
							onClick={() => setShowBurgerMenu(false)}
							aria-label="Go to home"
						>
							<FaRegUserCircle aria-hidden="true" />
						</Link>
						<Link
							to="/profile"
							style={headerStyle.userInfo}
							onClick={() => setShowBurgerMenu(false)}
						>
							<span style={headerStyle.userName}>{theUser.name || 'Guest'}</span>
							<span style={headerStyle.userWeight}>
								Weight - {theUser.weight ? `${theUser.weight}kg` : '—'}
							</span>
						</Link>
					</div>
				</div>

				<div style={headerStyle.actions}>
					<div style={headerStyle.installPrompt}>
						<PWAInstallButton />
					</div>
					<div style={headerStyle.notificationContainer} ref={notificationPopoverRef}>
						<button
							type="button"
							aria-label={`Notifications: ${unreadNotificationCount} unread`}
							aria-expanded={isNotificationPopoverOpen}
							aria-controls="notification-popover"
							onClick={() => {
								if (!isNotificationPopoverOpen) markAllNotificationsRead();
								setIsNotificationPopoverOpen((current) => !current);
								setShowBurgerMenu(false);
							}}
							style={headerStyle.notificationButton}
						>
							<FaBell aria-hidden="true" />
							{unreadNotificationCount > 0 && (
								<span style={headerStyle.notificationBadge}>
									{unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
								</span>
							)}
						</button>
						{isNotificationPopoverOpen && (
							<Suspense fallback={null}>
								<NotificationPopover
									onClose={() => setIsNotificationPopoverOpen(false)}
									onNavigate={() => setShowBurgerMenu(false)}
								/>
							</Suspense>
						)}
					</div>
					<BurgerButton buttonRef={burgerButtonRef} />
				</div>
			</div>
		</header>
	);
}
