import React, { lazy, Suspense, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import PWAInstallButton from './PWAInstallButton';
import { headerStyle } from './headerStyle';
import { toRem } from '../../styles/commonStyle';
import BurgerButton from './BurgerButton';
import BurgerMenu from './BurgerMenu';
import { GlobalContext } from '../../context/GlobalContext';
import { FaBell } from 'react-icons/fa';

const NotificationPopover = lazy(() => import('./NotificationPopover'));

export default function Header({ profileLayout = false }) {
	const { user = {} } = useContext(AuthContext);
	const {
		unreadNotificationCount,
		setShowBurgerMenu,
	} = useContext(GlobalContext);
	const location = useLocation();
	const navigate = useNavigate();
	const [isNotificationPopoverOpen, setIsNotificationPopoverOpen] = useState(false)
	const notificationPopoverRef = useRef(null)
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
		navigate(-1); // Возврат на предыдущую страницу
	};

	return (
		<header
			style={{
				...headerStyle.header,
				...(profileLayout && {
					padding: 'calc(12px + env(safe-area-inset-top, 0px)) 18px 0',
					flexDirection: 'row',
					gap: 0,
				}),
			}}
		>
			<PWAInstallButton />
			<BurgerMenu />
			<div style={{
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				width: '100%',
			}}>
				{/* Install Button */}
				<div style={{
					zIndex: 1000,
					whiteSpace: 'nowrap',
				}}>
					<div style={{
						display: 'flex',
						gap: toRem(30),
						alignItems: 'center',
						zIndex: 100,
					}}>
						{/* Кнопка "Назад" */}
						{showBackButton && (
							<button
								onClick={handleGoBack}
								style={headerStyle.backButton}
								aria-label="Назад"
							>
								<i style={headerStyle.icon}>←</i>
							</button>
						)}

						{/* Аватар */}
						<div style={headerStyle.user}>
							<Link to="/home" style={headerStyle.avatar} onClick={() => setShowBurgerMenu(false)}>
								<img
									style={headerStyle.avatarImage}
									src={'/user.png'}
									alt="User avatar"
								/>
							</Link>
							<Link to="/profile" style={headerStyle.userInfo} onClick={() => setShowBurgerMenu(false)}>
								<h1 style={headerStyle.userName}>{theUser.name || 'Гость'}</h1>
								<p style={headerStyle.userWeight}>Weight - {theUser.weight ? `${theUser.weight}kg` : '—'}</p>
							</Link>
						</div>
					</div>
				</div>
				<div style={{
					paddingRight: '22px',
					display: 'flex',
					width: '100%',
					justifyContent: 'flex-end',
				}}>
					<div style={headerStyle.notificationContainer} ref={notificationPopoverRef}>
							<button
								type="button"
								aria-label={`Notifications: ${unreadNotificationCount} unread`}
								aria-expanded={isNotificationPopoverOpen}
								aria-controls="notification-popover"
								onClick={() => {
									setIsNotificationPopoverOpen((current) => !current)
									setShowBurgerMenu(false)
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
				</div>
				<div style={{ display: 'flex', alignItems: 'center', gap: '12px',zIndex: '1001' }}>
					
					<BurgerButton />
				</div>
			</div>
		</header>
	);
}
