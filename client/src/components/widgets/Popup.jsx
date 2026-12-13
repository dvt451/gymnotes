import React, { useContext, useEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';
import { GlobalContext } from '../../context/GlobalContext';
import { createPopupStyle } from './popupStyle';

export default function Popup({
	isOpen,
	onClose,
	children,
	ariaLabel = 'Dialog',
	closeDisabled = false,
	contentStyle,
	contentLayerStyle,
	containerStyle,
	popupStyleOverride,
	hideCloseButton = false,
}) {
	const { mainColor } = useContext(GlobalContext);
	const popupStyle = createPopupStyle(mainColor);
	const dialogRef = useRef(null);
	const onCloseRef = useRef(onClose);
	const closeDisabledRef = useRef(closeDisabled);

	useEffect(() => {
		onCloseRef.current = onClose;
		closeDisabledRef.current = closeDisabled;
	}, [closeDisabled, onClose]);

	useEffect(() => {
		if (!isOpen) return undefined;

		const previousActiveElement = document.activeElement;
		const previousBodyOverflow = document.body.style.overflow;
		const previousRootOverflow = document.documentElement.style.overflow;
		document.body.style.overflow = 'hidden';
		document.documentElement.style.overflow = 'hidden';

		const getFocusableElements = () => Array.from(
			dialogRef.current?.querySelectorAll(
				'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
			) || []
		).filter((element) => element.getClientRects().length > 0);

		const initialFocus = dialogRef.current?.querySelector('[autofocus]') || getFocusableElements()[0];
		(initialFocus || dialogRef.current)?.focus();

		const handleKeyDown = (event) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				if (closeDisabledRef.current) return;
				onCloseRef.current?.(event);
				return;
			}

			if (event.key !== 'Tab') return;

			const focusableElements = getFocusableElements();
			if (focusableElements.length === 0) {
				event.preventDefault();
				dialogRef.current?.focus();
				return;
			}

			const firstElement = focusableElements[0];
			const lastElement = focusableElements[focusableElements.length - 1];
			if (event.shiftKey && (document.activeElement === firstElement || document.activeElement === dialogRef.current)) {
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
			document.documentElement.style.overflow = previousRootOverflow;
			if (previousActiveElement instanceof HTMLElement && previousActiveElement.isConnected) {
				previousActiveElement.focus();
			}
		};
	}, [isOpen]);

	if (!isOpen) return null;

	const handleClose = (event) => {
		if (closeDisabled) return;
		if (typeof onClose === 'function') onClose(event);
	};

	return (
		<div
			style={{ ...popupStyle.popup, ...popupStyleOverride }}
			className="popup"
			onClick={handleClose}
			onMouseDown={(event) => {
				if (event.target === event.currentTarget) event.preventDefault();
			}}
		>
			<div style={popupStyle.popupLayer} aria-hidden="true"></div>
			<div
				ref={dialogRef}
				style={{ ...popupStyle.popupContent, ...contentStyle }}
				role="dialog"
				aria-modal="true"
				aria-label={ariaLabel}
				tabIndex={-1}
				onClick={(event) => event.stopPropagation()}
			>
				<div style={{ ...popupStyle.popupContentLayer, ...contentLayerStyle }} aria-hidden="true"></div>
				{!hideCloseButton && (
					<div style={popupStyle.popupHeader}>
						<button
							type="button"
							onClick={handleClose}
							aria-label="Close dialog"
							disabled={closeDisabled}
							style={{
								...popupStyle.closeButton,
								...(closeDisabled && { opacity: 0.5, cursor: 'not-allowed' }),
							}}
						>
							<FiX aria-hidden="true" />
						</button>
					</div>
				)}
				<div style={{ ...popupStyle.popupContentContainer, ...containerStyle }}>
					{children}
				</div>
			</div>
		</div>
	);
}
