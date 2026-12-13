import React, { useContext, useMemo, useState } from 'react';
import {
	formatWeight,
} from './progressUtils';
import ProgressEllipseVisual from './ProgressEllipseVisual';
import { colors } from '../../../styles/commonStyle';
import { createPopupStyle } from '../../widgets/popupStyle';
import { GlobalContext } from '../../../context/GlobalContext';
import { AuthContext } from '../../../context/AuthContext';
import ExerciseHistoryModal from '../Exercises/ExerciseItem/ExerciseHistoryModal';
import { FaHistory } from 'react-icons/fa';

export default function ExerciseStatisticsSection({
	commonStyle,
	exercises = [],
	progressStyles,
}) {
	const { mainColor } = useContext(GlobalContext);
	const { BASE_URL } = useContext(AuthContext);
	const [searchValue, setSearchValue] = useState('');
	const [selectedExercise, setSelectedExercise] = useState(null);
	const popupStyle = createPopupStyle(mainColor);
	const groupedExercises = useMemo(() => {
		const normalizedQuery = searchValue.trim().toLowerCase();
		const filteredExercises = normalizedQuery
			? exercises.filter((exercise) => {
				const name = String(exercise?.name || '').toLowerCase();
				const muscleGroup = String(exercise?.muscleGroup || '').toLowerCase();
				return name.includes(normalizedQuery) || muscleGroup.includes(normalizedQuery);
			})
			: exercises;

		return filteredExercises.reduce((groups, exercise) => {
			const groupName = exercise?.muscleGroup || 'Other';
			if (!groups[groupName]) {
				groups[groupName] = [];
			}
			groups[groupName].push(exercise);
			return groups;
		}, {});
	}, [exercises, searchValue]);

	const groupedEntries = Object.entries(groupedExercises).sort(([leftName], [rightName]) =>
		leftName.localeCompare(rightName)
	);

	return (
		<div style={progressStyles.section}>
			<div style={{ ...commonStyle.titleHeader, ...progressStyles.exerciseGroupCard, ...progressStyles.titleHeader }}>
				<h2 style={commonStyle.title}>Exercise statistics</h2>
				<div style={{
					...progressStyles.exerciseSearchWrap, ...{
						width: '100%',
					}
				}}>
					<input
						type="text"
						value={searchValue}
						onChange={(event) => setSearchValue(event.target.value)}
						placeholder="Search exercise or muscle group"
						style={popupStyle.popupInput}
					/>
				</div>
			</div>

			<div style={progressStyles.exerciseGroupList}>
				{groupedEntries.map(([muscleGroup, groupExercises]) => (
					<div key={muscleGroup} style={progressStyles.exerciseGroupCard}>
						<div style={progressStyles.exerciseGroupHeader}>
							<h3 style={progressStyles.muscleGroupName}>{muscleGroup}</h3>
							<p style={progressStyles.subtitle}>
								{groupExercises.length} exercise{groupExercises.length === 1 ? '' : 's'}
							</p>
						</div>
						<div style={progressStyles.exerciseStatsList}>
							{groupExercises.map((exercise) => (
								<div
									key={exercise.exerciseId || exercise.name}
									style={progressStyles.exerciseStatCard}
								>
									<div style={progressStyles.exerciseStatLayout}>
										<div style={progressStyles.exerciseStatHeader}>
											<div style={progressStyles.exerciseStatNameBlock}>
												<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
													<h3 style={{ ...progressStyles.muscleGroupName, margin: 0 }}>{exercise.name}</h3>
													<button
														type="button"
														onClick={() => setSelectedExercise(exercise)}
														style={{
															background: 'transparent',
															border: 'none',
															color: colors.blueLight,
															cursor: 'pointer',
															padding: '6px',
															fontSize: '16px',
															display: 'flex',
															alignItems: 'center',
															justifyContent: 'center',
															flexShrink: 0,
														}}
														aria-label={`View ${exercise.name} history`}
														title="Exercise history"
													>
														<FaHistory />
													</button>
												</div>
												<p style={progressStyles.subtitle}>{exercise.muscleGroup}</p>
											</div>
										</div>
										<p style={progressStyles.exerciseRange}>
											<span style={{ color: colors.blueLight }}>{formatWeight(exercise.lowestWeight)}</span>
											{' · '}
											<span style={{ color: colors.green }}>{formatWeight(exercise.highestWeight)}</span>
										</p>
										<div style={progressStyles.exerciseVisualBlock}>
											<ProgressEllipseVisual
												progressPercent={exercise.progressPercent}
												progressStyles={progressStyles}
												label={null}
												size={80}
												stroke={8}
												valueFontSize={12}
												labelFontSize={6}
											/>
										</div>
									</div>
								</div>
							))}
						</div>
					</div>
				))}
			</div>
			<ExerciseHistoryModal
				isOpen={Boolean(selectedExercise)}
				onClose={() => setSelectedExercise(null)}
				exerciseId={selectedExercise?.exerciseId}
				exerciseName={selectedExercise?.name || ''}
				BASE_URL={BASE_URL}
			/>
			{groupedEntries.length === 0 && (
				<div style={progressStyles.statusCard}>
					<p style={progressStyles.statusText}>
						No exercises found for "{searchValue.trim()}".
					</p>
				</div>
			)}
		</div>
	);
}
