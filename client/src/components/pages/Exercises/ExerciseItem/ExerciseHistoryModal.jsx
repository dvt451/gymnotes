import React, { useContext, useEffect, useState } from 'react';
import { GlobalContext } from '../../../../context/GlobalContext';
import { getToken } from '../../../utils/getToken';
import Popup from '../../../widgets/Popup';
import { createExercisesStyles } from '../ExersicesStyles';
import InlineSpinner from '../../../widgets/InlineSpinner';
import { colors, toRem } from '../../../../styles/commonStyle';

const formatHistoryDate = (date) => {
	const [year, month, day] = String(date || '').split('-').map(Number);
	if (!year || !month || !day) return date || 'Unknown date';
	return new Date(year, month - 1, day).toLocaleDateString();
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
		<Popup isOpen={isOpen} onClose={onClose}>
			<h2 style={{ ...styles.modalTitle, margin: 0 }}>
				{exerciseName} history
			</h2>
			{isLoading ? (
				<div style={{ display: 'flex', justifyContent: 'center', padding: toRem(20) }}>
					<InlineSpinner size={24} thickness={3} color={mainColor || colors.green} />
				</div>
			) : error ? (
				<p style={{ ...styles.error, margin: 0 }}>{error}</p>
			) : history.length === 0 ? (
				<p style={{ ...styles.noWeights, margin: 0 }}>No exercise history yet.</p>
			) : (
				<div style={{ display: 'flex', flexDirection: 'column', gap: toRem(10), maxHeight: '55vh', overflowY: 'auto' }}>
					{history.map((day) => (
						<section
							key={day.date}
							style={{
								display: 'flex',
								flexDirection: 'column',
								gap: toRem(8),
								padding: toRem(12),
								borderRadius: toRem(8),
								backgroundColor: colors.labelBG,
							}}
						>
							<h3 style={{ margin: 0, color: colors.blueLight }}>
								{formatHistoryDate(day.date)}
							</h3>
							{day.weights.map((weight, weightIndex) => (
								<div
									key={`${day.date}-${weightIndex}`}
									style={{ display: 'flex', flexDirection: 'column', gap: toRem(4) }}
								>
									<strong style={{ color: colors.white }}>{weight.weight} kg</strong>
									{weight.sets.length > 0 ? (
										<div style={{ color: colors.gray }}>
											{weight.sets.map((reps, setIndex) => (
												<span key={`${weightIndex}-${setIndex}`}>
													Set {setIndex + 1}: {reps} reps
													{setIndex < weight.sets.length - 1 ? ' · ' : ''}
												</span>
											))}
										</div>
									) : (
										<span style={{ color: colors.gray }}>No reps recorded</span>
									)}
								</div>
							))}
						</section>
					))}
				</div>
			)}
			<button
				type="button"
				style={styles.addWeightButton}
				onClick={onClose}
			>
				Close
			</button>
		</Popup>
	);
}
