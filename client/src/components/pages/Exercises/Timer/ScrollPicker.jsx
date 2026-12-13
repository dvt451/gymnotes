import React, { useState, useRef } from 'react'

const localColors = {
	neonGreen: 'var(--green, #92E33C)',
	darkBg: 'var(--app-control-color, #202630)',
	textLight: 'var(--app-text-color, #f8fafc)',
	textMuted: 'var(--app-muted-text-color, #aeb8c7)',
}

export default function ScrollPicker({ value, onChange, min, max, label }) {
	const [isDragging, setIsDragging] = useState(false)
	const [scrollOffset, setScrollOffset] = useState(0)
	const [dragStartIndex, setDragStartIndex] = useState(0)
	const containerRef = useRef(null)
	const dragStartYRef = useRef(0)
	const itemHeight = 44
	const visibleItems = 3
	const dragSensitivity = 1.5

	const items = []
	for (let i = min; i <= max; i++) {
		items.push(i)
	}

	const getSelectedIndex = () => {
		return items.indexOf(value)
	}

	const handleDragStart = (clientY) => {
		setIsDragging(true)
		dragStartYRef.current = clientY
		setDragStartIndex(Math.max(0, getSelectedIndex()))
		setScrollOffset(0)
	}

	const handleDragMove = (clientY) => {
		if (!isDragging) return
		const deltaY = clientY - dragStartYRef.current
		const selectionStep = Math.round(-deltaY / (itemHeight * dragSensitivity))
		const newIndex = Math.max(0, Math.min(
			items.length - 1,
			dragStartIndex + selectionStep
		))
		setScrollOffset(deltaY / dragSensitivity)

		if (items[newIndex] !== undefined && items[newIndex] !== value) {
			onChange(items[newIndex])
		}
	}

	const handleDragEnd = () => {
		setIsDragging(false)
		setScrollOffset(0)
	}

	const handleMouseDown = (e) => handleDragStart(e.clientY)
	const handleMouseMove = (e) => handleDragMove(e.clientY)
	const handleMouseUp = handleDragEnd

	const handleTouchStart = (e) => {
		handleDragStart(e.touches[0].clientY)
	}

	const handleTouchMove = (e) => {
		if (!isDragging) return
		e.preventDefault()
		handleDragMove(e.touches[0].clientY)
	}

	const handleTouchEnd = handleDragEnd

	const centeredIndex = Math.round(getSelectedIndex())

	return (
		<div style={{
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			width: '70px',
			position: 'relative',
		}}>
			<label style={{
				color: localColors.textMuted,
				fontSize: '0.7375rem',
				textTransform: 'uppercase',
				letterSpacing: '0.5px',
				marginBottom: '4px',
				fontWeight: 600,
			}}>
				{label}
			</label>
			<div
				ref={containerRef}
				style={{
					height: `${itemHeight * visibleItems}px`,
					overflow: 'hidden',
					position: 'relative',
					width: '100%',
					cursor: 'pointer',
					touchAction: 'none',
					borderRadius: '12px',
					background: localColors.darkBg,
					border: `1px solid color-mix(in srgb, ${localColors.neonGreen} 13%, transparent)`,
				}}
				onMouseDown={handleMouseDown}
				onMouseMove={handleMouseMove}
				onMouseUp={handleMouseUp}
				onMouseLeave={handleMouseUp}
				onTouchStart={handleTouchStart}
				onTouchMove={handleTouchMove}
				onTouchEnd={handleTouchEnd}
			>
				<div style={{
					position: 'absolute',
					top: '50%',
					left: '0',
					right: '0',
					height: `${itemHeight}px`,
					transform: 'translateY(-50%)',
					background: `color-mix(in srgb, ${localColors.neonGreen} 7%, transparent)`,
					borderTop: `1px solid color-mix(in srgb, ${localColors.neonGreen} 20%, transparent)`,
					borderBottom: `1px solid color-mix(in srgb, ${localColors.neonGreen} 20%, transparent)`,
					pointerEvents: 'none',
					borderRadius: '4px',
				}} />

				<div style={{
					transform: `translateY(${(visibleItems - 1) * itemHeight / 2 - (isDragging ? dragStartIndex : centeredIndex) * itemHeight + (isDragging ? scrollOffset : 0)}px)`,
					transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
					willChange: 'transform',
				}}>
					{items.map((item, index) => (
						<div
							key={item}
							style={{
								height: `${itemHeight}px`,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								color: index === centeredIndex ? localColors.textLight : localColors.textMuted,
								fontSize: index === centeredIndex ? '1.1rem' : '0.9rem',
								fontWeight: index === centeredIndex ? 700 : 400,
								transition: 'all 0.2s',
								textShadow: index === centeredIndex
									? `0 0 20px color-mix(in srgb, ${localColors.neonGreen} 20%, transparent)`
									: 'none',
							}}
						>
							{item.toString().padStart(2, '0')}
						</div>
					))}
				</div>
			</div>
		</div>
	)
}