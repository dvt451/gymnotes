import React, { useRef, useState } from 'react';

const ACTION_WIDTH = 84;
const OPEN_THRESHOLD = 40;

// Swipe the row to the left to reveal a Delete button on the right (as in Hevy).
export default function SwipeToDelete({ children, onDelete, label = 'Delete' }) {
	const [offset, setOffset] = useState(0);
	const [isDragging, setIsDragging] = useState(false);
	const dragRef = useRef(null);
	const isOpen = offset <= -ACTION_WIDTH / 2;

	const handlePointerDown = (event) => {
		if (event.target.closest('input')) return;
		dragRef.current = { startX: event.clientX, startY: event.clientY, startOffset: offset, active: false };
	};

	const handlePointerMove = (event) => {
		const drag = dragRef.current;
		if (!drag) return;

		const deltaX = event.clientX - drag.startX;
		if (!drag.active) {
			if (Math.abs(deltaX) < 8 || Math.abs(deltaX) < Math.abs(event.clientY - drag.startY)) return;
			drag.active = true;
			setIsDragging(true);
			event.currentTarget.setPointerCapture?.(event.pointerId);
		}
		setOffset(Math.min(0, Math.max(-ACTION_WIDTH, drag.startOffset + deltaX)));
	};

	const finishDrag = () => {
		const drag = dragRef.current;
		dragRef.current = null;
		if (!drag?.active) return;
		setIsDragging(false);
		setOffset((current) => (current <= -OPEN_THRESHOLD ? -ACTION_WIDTH : 0));
	};

	return (
		<div style={{ position: 'relative', overflow: 'hidden', touchAction: 'pan-y' }}>
			<button
				type="button"
				tabIndex={isOpen ? 0 : -1}
				aria-hidden={!isOpen}
				onClick={() => {
					setOffset(0);
					onDelete();
				}}
				style={{
					position: 'absolute',
					top: 0,
					right: 0,
					bottom: 0,
					width: ACTION_WIDTH,
					border: 'none',
					backgroundColor: '#F43F5E',
					color: '#FFFFFF',
					fontSize: 15,
					fontWeight: 700,
					cursor: 'pointer',
				}}
			>
				{label}
			</button>
			<div
				onPointerDown={handlePointerDown}
				onPointerMove={handlePointerMove}
				onPointerUp={finishDrag}
				onPointerCancel={finishDrag}
				onClickCapture={(event) => {
					if (offset !== 0) {
						event.stopPropagation();
						event.preventDefault();
						setOffset(0);
					}
				}}
				style={{
					position: 'relative',
					transform: `translateX(${offset}px)`,
					transition: isDragging ? 'none' : 'transform 0.2s ease',
				}}
			>
				{children}
			</div>
		</div>
	);
}
