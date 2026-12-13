import React, { useContext, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import {
	FaBullseye,
	FaChartLine,
	FaHeadset,
	FaRegUser,
} from 'react-icons/fa';
import { GiMuscleUp } from 'react-icons/gi';
import { MdHomeFilled } from 'react-icons/md';
import { FiX } from 'react-icons/fi';
import { GlobalContext } from '../../context/GlobalContext';
import { style } from './burgerMenuStyle';

const menuItems = [
	{ path: '/home', label: 'Home', description: 'Your training dashboard', Icon: MdHomeFilled },
	{ path: '/progress', label: 'Progress', description: 'Review your training trends', Icon: FaChartLine },
	{ path: '/exercise-library', label: 'Library', description: 'Browse your exercises', Icon: GiMuscleUp },
	{ path: '/goals', label: 'Goals', description: 'Track your targets', Icon: FaBullseye },
	{ path: '/support', label: 'Support', description: 'Get help with the app', Icon: FaHeadset },
	{ path: '/profile', label: 'Profile', description: 'Account and app settings', Icon: FaRegUser },
];

export default function BurgerMenu({ triggerRef }) {
	const location = useLocation();
	const {
		mainColor,
		showBurgerMenu,
		setShowBurgerMenu,
	} = useContext(GlobalContext);
	const dialogRef = useRef(null);
	const accentColor = mainColor || 'var(--green)';
	const closeMenu = () => setShowBurgerMenu(false);

	useEffect(() => {
		if (!showBurgerMenu) return undefined;

		const dialogElement = dialogRef.current;
		const triggerElement = triggerRef?.current;
		const previousBodyOverflow = document.body.style.overflow;
		const previousDocumentOverflow = document.documentElement.style.overflow;
		document.body.style.overflow = 'hidden';
		document.documentElement.style.overflow = 'hidden';
		dialogElement?.querySelector('button, a[href]')?.focus();

		const handleKeyDown = (event) => {
			if (event.key === 'Escape') {
				setShowBurgerMenu(false);
				triggerElement?.focus();
				return;
			}

			if (event.key !== 'Tab') return;

			const focusableElements = dialogElement?.querySelectorAll(
				'button:not([disabled]), a[href]'
			);
			if (!focusableElements?.length) return;

			const firstElement = focusableElements[0];
			const lastElement = focusableElements[focusableElements.length - 1];
			if (event.shiftKey && document.activeElement === firstElement) {
				event.preventDefault();
				lastElement.focus();
			} else if (!event.shiftKey && document.activeElement === lastElement) {
				event.preventDefault();
				firstElement.focus();
			}
		};
		document.addEventListener('keydown', handleKeyDown);

		return () => {
			document.removeEventListener('keydown', handleKeyDown);
			document.body.style.overflow = previousBodyOverflow;
			document.documentElement.style.overflow = previousDocumentOverflow;
			if (dialogElement?.contains(document.activeElement)) {
				triggerElement?.focus();
			}
		};
	}, [showBurgerMenu, setShowBurgerMenu, triggerRef]);

	return createPortal(
		<div
			role="presentation"
			aria-hidden={!showBurgerMenu}
			style={{
				...style.burgerMenu,
				opacity: showBurgerMenu ? 1 : 0,
				visibility: showBurgerMenu ? 'visible' : 'hidden',
				pointerEvents: showBurgerMenu ? 'auto' : 'none',
				transition: showBurgerMenu
					? 'opacity 0.25s ease, visibility 0s'
					: 'opacity 0.25s ease, visibility 0s linear 0.25s',
			}}
			inert={!showBurgerMenu}
			onClick={closeMenu}
		>
			<nav
				ref={dialogRef}
				id="main-navigation"
				role="dialog"
				aria-modal="true"
				aria-labelledby="main-navigation-title"
				style={{
					...style.navigationPanel,
					transform: showBurgerMenu ? 'translateX(0)' : 'translateX(105%)',
				}}
				onClick={(event) => event.stopPropagation()}
			>
				<div style={style.navigationHeading}>
					<div style={style.navigationBrand}>
						<span
							style={{
								...style.navigationBrandIcon,
								color: accentColor,
								borderColor: `color-mix(in srgb, ${accentColor} 35%, var(--app-border-color, #252b34))`,
								backgroundColor: `color-mix(in srgb, ${accentColor} 12%, var(--app-raised-color, #202630))`,
							}}
						>
							<GiMuscleUp aria-hidden="true" />
						</span>
						<div style={style.navigationBrandText}>
							<span style={{ ...style.navigationEyebrow, color: accentColor }}>
								LIFT LOG
							</span>
							<strong id="main-navigation-title" style={style.navigationTitle}>
								Navigation
							</strong>
						</div>
					</div>
					<button
						type="button"
						style={style.closeButton}
						onClick={closeMenu}
						aria-label="Close menu"
					>
						<FiX aria-hidden="true" />
					</button>
				</div>
				<div style={style.navigationSectionLabel}>YOUR WORKSPACE</div>
				{menuItems.map((item) => {
					const { path, label, description, Icon } = item;
					const isActive = location.pathname === path
						|| location.pathname.startsWith(`${path}/`);
					const activeColor = accentColor;

					return (
						<Link
							key={path}
							to={path}
							aria-current={isActive ? 'page' : undefined}
							onClick={closeMenu}
							style={{
								...style.navigationLink,
								borderColor: isActive
									? `color-mix(in srgb, ${activeColor} 45%, var(--app-border-color, #252b34))`
									: 'var(--app-border-color, #252b34)',
								backgroundColor: isActive
									? `color-mix(in srgb, ${activeColor} 12%, var(--app-raised-color, #202630))`
									: 'var(--app-raised-color, #202630)',
							}}
						>
							<span
								style={{
									...style.navigationIcon,
									color: isActive
										? activeColor
										: 'var(--app-muted-text-color, #aeb8c7)',
								}}
							>
								<Icon aria-hidden="true" />
							</span>
							<span style={style.navigationCopy}>
								<span
									style={{
										...style.navigationLabel,
										color: isActive
											? activeColor
											: 'var(--app-navigation-text-color, var(--app-text-color, #fff))',
									}}
								>
									{label}
								</span>
								<span style={style.navigationDescription}>{description}</span>
							</span>
							{isActive && <span style={{ ...style.activeDot, backgroundColor: activeColor }} />}
						</Link>
					);
				})}
			</nav>
		</div>,
		document.body
	);
}
