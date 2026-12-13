import React, { useContext, useEffect, useState } from 'react';
import { GlobalContext } from '../../../../context/GlobalContext';
import { getToken } from '../../../utils/getToken';
import Popup from '../../../widgets/Popup';
import { createExercisesStyles } from '../ExersicesStyles';
import InlineSpinner from '../../../widgets/InlineSpinner';
import { colors, toRem } from '../../../../styles/commonStyle';
import { FaCalendarAlt, FaHistory } from 'react-icons/fa';

const formatHistoryDate = (date) => {
	const [year, month, day] = String(date || '').split('-').map(Number);
	if (!year || !month || !day) return date || 'Unknown date';
	return new Date(year, month - 1, day).toLocaleDateString();
};

const getRepsValue = (set) => {
	const value = Number(set && typeof set === 'object' ? set.reps : set);
	return Number.isFinite(value) ? value : '—';
};

export default function ExerciseHistoryModal({
	isOpen,
	onClose,
	exerciseId,
	exerciseName,
	BASE_URL,
}) {
	const { mainColor } = useContext(GlobalContext);
	const styles = createExercisesStyles(mainColor);
	const [history, setHistory] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	useEffect(() => {
		if (!isOpen || !exerciseId) return undefined;

		const controller = new AbortController();
		const loadHistory = async () => {
			setIsLoading(true);
			setError('');
			setHistory([]);

			try {
				const token = getToken();
				if (!token) throw new Error('You must be signed in to view exercise history.');

				const response = await fetch(
					`${BASE_URL}/api/exercise-library/${exerciseId}/history`,
					{
						headers: { Authorization: `Bearer ${token}` },
						signal: controller.signal,
					}
				);

				const data = await response.json();
				if (!response.ok) {
					throw new Error(data?.message || 'Failed to load exercise history.');
				}

				setHistory(Array.isArray(data.history) ? data.history : []);
			} catch (err) {
				if (err.name !== 'AbortError') {
					setError(err.message || 'Failed to load exercise history.');
				}
			} finally {
				if (!controller.signal.aborted) {
					setIsLoading(false);
				}
			}
		};

		loadHistory();
		return () => controller.abort();
	}, [BASE_URL, exerciseId, isOpen]);

	return (
		<Popup
			isOpen={isOpen}
			onClose={onClose}
			ariaLabel={`Exercise history for ${exerciseName}`}
			contentStyle={{ maxWidth: toRem(1200) }}
			containerStyle={{
				padding: `0 ${toRem(18)} ${toRem(18)}`,
				gap: toRem(14),
			}}
		>
			<div style={{
				display: 'flex',
				alignItems: 'center',
				gap: toRem(12),
				minWidth: 0,
				padding: toRem(12),
				border: `1px solid ${colors.border}`,
				borderRadius: toRem(16),
				backgroundColor: colors.raised,
			}}>
				<span style={{
					display: 'grid',
					width: toRem(42),
					height: toRem(42),
					flex: `0 0 ${toRem(42)}`,
					placeItems: 'center',
					borderRadius: toRem(13),
					backgroundColor: `color-mix(in srgb, ${mainColor || colors.green} 16%, ${colors.card})`,
					color: mainColor || colors.green,
					fontSize: toRem(18),
				}}>
					<FaHistory aria-hidden="true" />
				</span>
				<div style={{ minWidth: 0 }}>
					<span style={{
						display: 'block',
						marginBottom: toRem(3),
						color: colors.mutedText,
						fontSize: toRem(13),
						fontWeight: 700,
						letterSpacing: '0.08em',
						textTransform: 'uppercase',
					}}>
						Exercise history
					</span>
					<h2 style={{
						margin: 0,
						overflow: 'hidden',
						color: 'var(--app-exercise-item-text-color, #f8fafc)',
						fontSize: toRem(18),
						fontWeight: 700,
						textOverflow: 'ellipsis',
						whiteSpace: 'nowrap',
					}}>
						{exerciseName}
					</h2>
				</div>
			</div>
			{isLoading ? (
				<div style={{
					display: 'flex',
					justifyContent: 'center',
					padding: `${toRem(30)} 0`,
					border: `1px solid ${colors.border}`,
					borderRadius: toRem(16),
					backgroundColor: 'var(--app-exercise-item-color, #0e1319)',
				}}>
					<InlineSpinner size={24} thickness={3} color={mainColor || colors.green} />
				</div>
			) : error ? (
				<p style={{ ...styles.error, margin: 0 }}>{error}</p>
			) : history.length === 0 ? (
				<div style={{
					display: 'grid',
					justifyItems: 'center',
					gap: toRem(8),
					padding: `${toRem(26)} ${toRem(16)}`,
					border: `1px solid ${colors.border}`,
					borderRadius: toRem(16),
					backgroundColor: 'var(--app-exercise-item-color, #0e1319)',
					color: colors.mutedText,
					textAlign: 'center',
				}}>
					<FaHistory aria-hidden="true" style={{ color: mainColor || colors.green, fontSize: toRem(22) }} />
					<p style={{ ...styles.noWeights, margin: 0, padding: 0 }}>No exercise history yet.</p>
				</div>
			) : (
				<div style={{
					display: 'flex',
					flexDirection: 'column',
					gap: toRem(10),
					maxHeight: 'min(55vh, 480px)',
					overflowY: 'auto',
					overscrollBehavior: 'contain',
					paddingRight: toRem(2),
				}}>
					{history.map((day) => {
						const dayWeights = Array.isArray(day.weights) ? day.weights : [];
						return (
						<section
							key={day.date}
							style={{
								display: 'flex',
								flexDirection: 'column',
								gap: toRem(10),
								padding: toRem(12),
								borderRadius: toRem(18),
								border: `1px solid ${colors.border}`,
								backgroundColor: colors.exerciseItem,
							}}
						>
							<div style={{
								display: 'flex',
								alignItems: 'center',
								gap: toRem(8),
								paddingBottom: toRem(9),
								borderBottom: `1px solid ${colors.border}`,
							}}>
								<FaCalendarAlt aria-hidden="true" style={{ color: colors.blueLight, flexShrink: 0 }} />
								<h3 style={{
									flex: 1,
									minWidth: 0,
									margin: 0,
									color: colors.blueLight,
									fontSize: toRem(17),
									fontWeight: 700,
								}}>
									{formatHistoryDate(day.date)}
								</h3>
								<span style={{
									padding: `${toRem(4)} ${toRem(8)}`,
									border: `1px solid ${colors.border}`,
									borderRadius: '999px',
									backgroundColor: colors.control,
									color: colors.mutedText,
									fontSize: toRem(13),
									fontWeight: 600,
									whiteSpace: 'nowrap',
								}}>
									{dayWeights.length} {dayWeights.length === 1 ? 'weight' : 'weights'}
								</span>
							</div>
							{dayWeights.length > 0 ? (
								<div style={{ display: 'flex', flexDirection: 'column', gap: toRem(7) }}>
									{dayWeights.map((weight, weightIndex) => {
										const sets = Array.isArray(weight.sets) ? weight.sets : [];
										return (
											<div key={`${day.date}-${weightIndex}`} style={{
												...styles.weightBlock,
												flexWrap: 'wrap',
											}}>
												<span style={styles.weightButton}>
													<span style={styles.weightText}>
														{weight.weight} <span style={styles.weightUnit}>kg</span>
													</span>
												</span>
												<div style={{
													display: 'flex',
													flex: 1,
													flexWrap: 'wrap',
													gap: toRem(7),
													minWidth: 0,
												}}>
													{sets.length > 0 ? sets.map((set, setIndex) => (
														<span
															key={`${weightIndex}-${setIndex}`}
															style={styles.setTile}
															title={`Set ${setIndex + 1}: ${getRepsValue(set)} reps`}
															aria-label={`Set ${setIndex + 1}: ${getRepsValue(set)} reps`}
														>
															<span style={styles.setText}>{getRepsValue(set)}</span>
														</span>
													)) : (
														<span style={{
															alignSelf: 'center',
															color: colors.mutedText,
															fontSize: toRem(15),
														}}>
															No reps recorded
														</span>
													)}
												</div>
											</div>
										);
									})}
								</div>
							) : (
								<span style={{ color: colors.mutedText, fontSize: toRem(15) }}>No weights recorded</span>
							)}
						</section>
						);
					})}
				</div>
			)}
			<button
				type="button"
				style={{ ...styles.addWeightButton, width: '100%', minHeight: toRem(44), borderRadius: toRem(12) }}
				onClick={onClose}
			>
				Close
			</button>
		</Popup>
	);
}
