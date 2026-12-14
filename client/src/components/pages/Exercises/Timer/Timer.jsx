import React, { useState, useEffect, useRef, useContext } from 'react'
import ScrollPicker from './ScrollPicker'
import TimerDisplay from './TimerDisplay'
import TimerSettings from './TimerSettings'
import TimerActions from './TimerActions'
import { FaPause, FaPlay } from 'react-icons/fa'
import { LuRotateCcw } from 'react-icons/lu'
import { GlobalContext } from '../../../../context/GlobalContext'
import { subscribeToRestTimerStart } from './restTimerEvents'

// Custom colors matching the design
const localColors = {
	neonGreen: 'var(--green, #92E33C)',
	neonYellow: 'var(--orange, #FFCC00)',
	darkBg: 'var(--app-background, #0C0E14)',
	darkCard: 'var(--app-card-color, #0F121A)',
	darkSurface: 'var(--app-raised-color, #171c27)',
	textLight: 'var(--app-text-color, #eef3fc)',
	textMuted: 'var(--app-muted-text-color, #7b849c)',
}

export default function Timer() {
	// Timer settings
	const [minutes, setMinutes] = useState(1)
	const [seconds, setSeconds] = useState(30)
	const [currentTime, setCurrentTime] = useState(90)
	const totalTime = minutes * 60 + seconds
	const [isRunning, setIsRunning] = useState(false)
	const [isPaused, setIsPaused] = useState(false)
	const [isFinished, setIsFinished] = useState(false)
	const [showTimer, setShowTimer] = useState(false)
	const [isReset, setIsReset] = useState(false) // Track reset state
	const intervalRef = useRef(null)
	const { timerDisplayState, setTimerDisplayState } = useContext(GlobalContext);

	useEffect(() => {
		if (!timerDisplayState) return undefined;

		const scrollY = window.scrollY;
		const bodyStyles = {
			position: document.body.style.position,
			top: document.body.style.top,
			left: document.body.style.left,
			right: document.body.style.right,
			width: document.body.style.width,
			overflow: document.body.style.overflow,
		};
		const htmlOverflow = document.documentElement.style.overflow;

		document.body.style.position = 'fixed';
		document.body.style.top = `-${scrollY}px`;
		document.body.style.left = '0';
		document.body.style.right = '0';
		document.body.style.width = '100%';
		document.body.style.overflow = 'hidden';
		document.documentElement.style.overflow = 'hidden';

		return () => {
			Object.assign(document.body.style, bodyStyles);
			document.documentElement.style.overflow = htmlOverflow;
			window.scrollTo(0, scrollY);
		};
	}, [timerDisplayState]);

	// Calculate total seconds from minutes and seconds
	const getTotalSeconds = (mins, secs) => {
		return mins * 60 + secs
	}

	// Format time as MM:SS
	const formatTime = (seconds) => {
		const mins = Math.floor(seconds / 60)
		const secs = seconds % 60
		return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
	}

	// Handle start
	const handleStart = () => {
		const total = getTotalSeconds(minutes, seconds)
		setCurrentTime(total)
		setShowTimer(true)
		setIsRunning(true)
		setIsPaused(false)
		setIsFinished(false)
		setIsReset(false)
	}

	// Handle pause
	const handlePause = () => {
		if (intervalRef.current) {
			clearInterval(intervalRef.current)
			intervalRef.current = null
		}
		setIsPaused(true)
		setIsRunning(false)
	}

	// Handle resume
	const handleResume = () => {
		if (isFinished) {
			// If finished, restart timer
			const total = getTotalSeconds(minutes, seconds)
			setCurrentTime(total)
			setIsFinished(false)
			setIsReset(false)
			setIsRunning(true)
			setIsPaused(false)
		} else if (isReset) {
			// If reset, start timer
			const total = getTotalSeconds(minutes, seconds)
			setCurrentTime(total)
			setIsReset(false)
			setIsRunning(true)
			setIsPaused(false)
		} else {
			setIsPaused(false)
			setIsRunning(true)
		}
	}

	// Handle stop - stops timer and goes back to settings
	const handleStop = () => {
		if (intervalRef.current) {
			clearInterval(intervalRef.current)
			intervalRef.current = null
		}
		setIsRunning(false)
		setIsPaused(false)
		setIsFinished(false)
		setIsReset(false)
		const total = getTotalSeconds(minutes, seconds)
		setCurrentTime(total)
		setShowTimer(false)
	}

	// Handle reset - reset timer but stay on timer display, show START button
	const handleReset = () => {
		if (intervalRef.current) {
			clearInterval(intervalRef.current)
			intervalRef.current = null
		}
		setIsRunning(false)
		setIsPaused(false)
		setIsFinished(false)
		setIsReset(true) // Set reset state to show START button
		const total = getTotalSeconds(minutes, seconds)
		setCurrentTime(total)
		setShowTimer(true)
	}

	const adjustTime = (change) => {
		const nextTime = Math.min(5999, Math.max(15, currentTime + change))
		setMinutes(Math.floor(nextTime / 60))
		setSeconds(nextTime % 60)
		setCurrentTime(nextTime)
		setIsFinished(false)
		setIsReset(false)
	}

	const handleCompactToggle = () => {
		if (isRunning) {
			handlePause()
		} else if (isPaused || isFinished || isReset) {
			handleResume()
		} else {
			handleStart()
		}
	}

	// Timer logic
	useEffect(() => {
		if (isRunning && showTimer) {
			intervalRef.current = window.setInterval(() => {
				setCurrentTime((prevTime) => {
					// If time is 1 or less, stop at 00:00
					if (prevTime <= 1) {
						// Clear interval immediately
						if (intervalRef.current) {
							clearInterval(intervalRef.current)
							intervalRef.current = null
						}
						setIsRunning(false)
						setIsFinished(true)
						setIsReset(false)
						return 0
					}
					return prevTime - 1
				})
			}, 1000)
		} else {
			if (intervalRef.current) {
				clearInterval(intervalRef.current)
				intervalRef.current = null
			}
		}

		return () => {
			if (intervalRef.current) {
				clearInterval(intervalRef.current)
				intervalRef.current = null
			}
		}
	}, [isRunning, showTimer])

	// Completing a set elsewhere in the app restarts the rest countdown.
	const startWithDuration = (total) => {
		setMinutes(Math.floor(total / 60))
		setSeconds(total % 60)
		setCurrentTime(total)
		setShowTimer(true)
		setIsRunning(true)
		setIsPaused(false)
		setIsFinished(false)
		setIsReset(false)
	}
	const startWithDurationRef = useRef(startWithDuration)
	useEffect(() => {
		startWithDurationRef.current = startWithDuration
	})
	useEffect(() => subscribeToRestTimerStart((event) => {
		const total = Number(event.detail?.seconds)
		if (total > 0) startWithDurationRef.current(total)
	}), [])

	return (
		<>
			<div style={{
				position: 'fixed',
				zIndex: 100,
				left: '50%',
				bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
				transform: 'translateX(-50%)',
				width: 'calc(100% - 24px)',
				maxWidth: '1200px',
				boxSizing: 'border-box',
				display: 'flex',
				alignItems: 'center',
				gap: '8px',
				padding: '9px 10px',
				borderRadius: '18px',
				border: '1px solid var(--app-border-color, #252b34)',
				backgroundColor: 'var(--app-card-color, #11161d)',
				boxShadow: '0 8px 24px rgb(0 0 0 / 35%)',
			}}>
				<button
					type="button"
					onClick={handleCompactToggle}
					aria-label={isRunning ? 'Pause rest timer' : 'Start or resume rest timer'}
					style={{
						width: '40px',
						height: '40px',
						flexShrink: 0,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						borderRadius: '12px',
						border: '1px solid color-mix(in srgb, var(--green, #92E33C) 35%, transparent)',
						backgroundColor: 'color-mix(in srgb, var(--green, #92E33C) 15%, var(--app-card-color, #11161d))',
						color: localColors.neonGreen,
						fontSize: '17px',
					}}
				>
					{isRunning ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
				</button>
				<button
					type="button"
					onClick={() => setTimerDisplayState(true)}
					aria-label={`Rest timer, ${formatTime(currentTime)} remaining. Open timer settings`}
					style={{
						flex: 1,
						minWidth: 0,
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'flex-start',
						justifyContent: 'center',
						gap: '1px',
						padding: '0 2px',
						border: 'none',
						background: 'transparent',
						color: localColors.textLight,
						textAlign: 'left',
					}}
				>
					<span style={{
						color: localColors.textMuted,
						fontSize: '14px',
						fontWeight: 600,
						lineHeight: 1.1,
						textTransform: 'uppercase',
					}}>
						{isFinished ? 'Отдых завершен' : 'Отдых'}
					</span>
					<span style={{
						fontSize: '18px',
						fontWeight: 700,
						fontVariantNumeric: 'tabular-nums',
						lineHeight: 1.2,
					}}>
						{formatTime(currentTime)}
					</span>
				</button>
				<button
					type="button"
					onClick={() => adjustTime(-15)}
					aria-label="Decrease rest time by 15 seconds"
					disabled={currentTime <= 15}
					style={{
						height: '38px',
						minWidth: '44px',
						padding: '0 7px',
						borderRadius: '11px',
						border: '1px solid var(--app-border-color, #252b34)',
						backgroundColor: 'var(--app-control-color, #1a2028)',
						color: localColors.textLight,
						fontSize: '15px',
						fontWeight: 600,
						opacity: currentTime <= 15 ? 0.45 : 1,
					}}
				>
					-15с
				</button>
				<button
					type="button"
					onClick={() => adjustTime(15)}
					aria-label="Increase rest time by 15 seconds"
					disabled={currentTime >= 5999}
					style={{
						height: '38px',
						minWidth: '44px',
						padding: '0 7px',
						borderRadius: '11px',
						border: '1px solid var(--app-border-color, #252b34)',
						backgroundColor: 'var(--app-control-color, #1a2028)',
						color: localColors.textLight,
						fontSize: '15px',
						fontWeight: 600,
						opacity: currentTime >= 5999 ? 0.45 : 1,
					}}
				>
					+15с
				</button>
				<button
					type="button"
					onClick={handleReset}
					aria-label="Reset rest timer"
					title="Reset timer"
					style={{
						width: '38px',
						height: '38px',
						flexShrink: 0,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						borderRadius: '11px',
						border: '1px solid var(--app-border-color, #252b34)',
						backgroundColor: 'var(--app-control-color, #1a2028)',
						color: localColors.textMuted,
						fontSize: '16px',
					}}
				>
					<LuRotateCcw aria-hidden="true" />
				</button>
			</div>

		<div style={{
			position: 'fixed',
			zIndex: 110,
			left: '0',
			bottom: timerDisplayState ? '0' : '-100%',
			width: '100%',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			transition: 'all 0.3s ease-in-out',
		}}>
			<div style={{
				width: '100%',
				background: localColors.darkBg,
				borderRadius: '56px 56px 0 0',
				padding: '16px 10px 24px',
				boxShadow: `0 40px 70px rgba(0,0,0,0.9), 0 0 0 2px color-mix(in srgb, ${localColors.neonGreen} 13%, transparent), 0 0 0 6px var(--app-card-color, #11161d)`,
			}}>
				<div style={{
					background: localColors.darkBg,
					borderRadius: '40px',
					padding: '26px 18px 30px',
					boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${localColors.neonGreen} 7%, transparent)`,
					position: 'relative',
					overflow: 'hidden',
				}}>
					{/* Header */}
					<div style={{
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						marginBottom: '16px',
					}}>
						<div style={{
							color: localColors.textMuted,
							fontSize: '0.9875rem',
							fontWeight: 500,
							textTransform: 'uppercase',
							letterSpacing: '1px',
						}}>
							{showTimer ? (
								isFinished ? '✅ FINISHED' : (isPaused ? <FaPause /> + `PAUSED` : (isReset ? 'READY' : 'TIMER'))
							) : 'SET TIMER'}
						</div>
						<div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end', flex: '1 1 auto' }}>
							<button onClick={() => setTimerDisplayState(false)}>
								Back
							</button>
						</div>
					</div>

					{/* Timer Display or Settings */}
					{showTimer ? (
						<TimerDisplay
							time={currentTime}
							totalTime={totalTime}
							isRunning={isRunning || isPaused}
							isPaused={isPaused}
							isFinished={isFinished}
							isReset={isReset}
							formatTime={formatTime}
						/>
					) : (
						<TimerSettings
							minutes={minutes}
							setMinutes={setMinutes}
							seconds={seconds}
							setSeconds={setSeconds}
						/>
					)}

					{/* Actions */}
					<TimerActions
						showTimer={showTimer}
						isRunning={isRunning}
						isPaused={isPaused}
						isFinished={isFinished}
						isReset={isReset}
						onStart={handleStart}
						onStop={handleStop}
						onPause={handlePause}
						onResume={handleResume}
						onReset={handleReset}
					/>
				</div>
			</div>

			{/* Keyframe animation for pulse */}
			<style>{`
				@keyframes pulse-dot {
					0% { opacity: 0.6; transform: scale(1); }
					50% { opacity: 1; transform: scale(1.4); }
					100% { opacity: 0.6; transform: scale(1); }
				}
			`}</style>
		</div >
		</>
	)
}