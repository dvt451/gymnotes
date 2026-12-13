import React, { useContext } from 'react';
import { GlobalContext } from '../../../../context/GlobalContext';
import { createExercisesStyles } from '../ExersicesStyles';
import { colors, toRem } from '../../../../styles/commonStyle';
import { PiChartLineUp } from 'react-icons/pi';
import { BiMessageDetail } from "react-icons/bi";

const normalizeSets = (sets = []) =>
	sets.map((setValue, index) => {
		if (setValue && typeof setValue === 'object') {
			return {
				_id: setValue._id || `prev_set_${index}`,
				reps: Number(setValue.reps) || 0,
			};
		}

		return {
			_id: `prev_set_${index}`,
			reps: Number(setValue) || 0,
		};
	});

const getRelativeDate = (value) => {
	const [year, month, day] = String(value || '').slice(0, 10).split('-').map(Number);
	if (!year || !month || !day) return '';

	const previousDay = Date.UTC(year, month - 1, day);
	const now = new Date();
	const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
	const daysAgo = Math.max(0, Math.round((today - previousDay) / 86400000));

	if (daysAgo === 0) return 'today';
	if (daysAgo === 1) return '1 day ago';
	return `${daysAgo} days ago`;
};

export default function PrevWeights({
	historyEntries = [],
	weights = [],
	previousDate = '',
	prevComment = '',
}) {
	const { mainColor } = useContext(GlobalContext);
	const styles = createExercisesStyles(mainColor);

	const normalizedEntries = Array.isArray(historyEntries) && historyEntries.length > 0
		? historyEntries
		: (Array.isArray(weights) && weights.length > 0 ? [{ date: previousDate, weights, comment: prevComment }] : []);

	const visibleEntries = normalizedEntries
		.map((entry) => {
			const entryDate = entry?.date || previousDate;
			const entryWeights = Array.isArray(entry?.weights) ? entry.weights : [];
			const normalizedComment = (entry?.comment || prevComment || '').trim();
			const hasContent = entryWeights.length > 0 || normalizedComment;

			if (!hasContent) return null;

			return {
				...entry,
				date: entryDate,
				weights: entryWeights,
				comment: normalizedComment,
			};
		})
		.filter(Boolean);

	if (visibleEntries.length === 0) {
		return null;
	}

	return (
		<div style={{ ...styles.settingsRow, marginTop: 0 }}>
			{visibleEntries.map((entry, entryIndex) => {
				const entryDate = entry?.date || previousDate;
				const entryWeights = Array.isArray(entry?.weights) ? entry.weights : [];
				const normalizedComment = (entry?.comment || '').trim();
				const relativeDate = getRelativeDate(entryDate);

				return (
					<div key={`${entryDate}-${entryIndex}`} style={{ display: 'flex', flexDirection: 'column', gap: toRem(6), width: '100%' }}>
						<div style={styles.PrevWeightBlock}>
							<PiChartLineUp aria-hidden="true" style={{ color: 'var(--blueLight)', flexShrink: 0 }} />
							<span>{relativeDate ? `Last time (${relativeDate}):` : 'Last time:'}</span>
							<div style={{ display: 'flex', flexWrap: 'wrap', gap: toRem(6) }}>
								{entryWeights.map((weight, weightIndex) => {
									const normalizedSets = normalizeSets(weight.sets || []);

									return (
										<span
											key={weight._id || `${weight.weight}-${weightIndex}`}
											style={{ color: 'var(--blueLight)', whiteSpace: 'nowrap' }}
										>
											{weight.weight} kg
											{normalizedSets.length > 0 && ` × ${normalizedSets.map((set) => set.reps).join(', ')}`}
										</span>
									);
								})}
							</div>
						</div>

						{normalizedComment && (
							<div style={{
								width: '100%',
								display: 'flex',
								alignItems: 'center',
								gap: toRem(8),
								padding: `${toRem(7)} ${toRem(10)}`,
								color: 'var(--app-exercise-item-text-color, #ffffff)',
								backgroundColor: 'color-mix(in srgb, var(--blueLight, #00C8FF) 4%, transparent)',
								borderRadius: toRem(8),
								borderLeft: `2px solid ${colors.blueLight}`,
							}}>
								<span style={{
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									borderRadius: '50%',
									width: toRem(28),
									height: toRem(28),
									flex: '1.75rem 0 0',
									backgroundColor: 'color-mix(in srgb, var(--blueLight) 19%, transparent)',
								}}>
									<BiMessageDetail style={{ fontSize: toRem(18) }} />
								</span>
								<div>
									<p style={{ ...styles.exerciseCommentTitle, fontSize: toRem(14) }}>Previous note</p>
									<span style={styles.exercisePreviousCommentText}>{normalizedComment}</span>
								</div>
							</div>
						)}
					</div>
				);
			})}
		</div>
	);
}
