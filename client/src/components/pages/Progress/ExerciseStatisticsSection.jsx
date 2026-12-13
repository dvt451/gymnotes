import React, { useContext, useMemo, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import { FaHistory } from 'react-icons/fa';
import { formatWeight } from './progressUtils';
import ProgressEllipseVisual from './ProgressEllipseVisual';
import { AuthContext } from '../../../context/AuthContext';
import ExerciseHistoryModal from '../Exercises/ExerciseItem/ExerciseHistoryModal';

export default function ExerciseStatisticsSection({
	exercises = [],
	progressStyles,
}) {
	const { BASE_URL } = useContext(AuthContext);
	const [searchValue, setSearchValue] = useState('');
	const [selectedMuscleGroup, setSelectedMuscleGroup] = useState('All');
	const [selectedExercise, setSelectedExercise] = useState(null);
	const muscleGroups = useMemo(
		() => [...new Set(exercises.map((exercise) => exercise?.muscleGroup || 'Others'))]
			.sort((left, right) => left.localeCompare(right)),
		[exercises]
	);
	const visibleExercises = useMemo(() => {
		const normalizedQuery = searchValue.trim().toLowerCase();
		return exercises.filter((exercise) => {
			const name = String(exercise?.name || '').toLowerCase();
			const muscleGroup = exercise?.muscleGroup || 'Others';
			const matchesQuery = !normalizedQuery
				|| name.includes(normalizedQuery)
				|| muscleGroup.toLowerCase().includes(normalizedQuery);
			const matchesGroup = selectedMuscleGroup === 'All'
				|| muscleGroup === selectedMuscleGroup;
			return matchesQuery && matchesGroup;
		});
	}, [exercises, searchValue, selectedMuscleGroup]);
	const groupedExercises = useMemo(
		() => visibleExercises.reduce((groups, exercise) => {
			const groupName = exercise?.muscleGroup || 'Others';
			if (!groups[groupName]) groups[groupName] = [];
			groups[groupName].push(exercise);
			return groups;
		}, {}),
		[visibleExercises]
	);
	const groupedEntries = Object.entries(groupedExercises);

	return (
		<section style={progressStyles.section}>
			<div style={progressStyles.exerciseGroupCard}>
				<div style={progressStyles.exerciseGroupHeader}>
					<h2 style={{ ...progressStyles.muscleGroupName, margin: 0 }}>
						Exercise statistics
					</h2>
					<span style={progressStyles.exerciseTrackedCount}>
						{visibleExercises.length} tracked
					</span>
				</div>
				<div style={progressStyles.exerciseSearchWrap}>
					<FiSearch
						aria-hidden="true"
						style={{
							position: 'absolute',
							left: '10px',
							color: 'var(--app-muted-text-color, #718096)',
							fontSize: '16px',
						}}
					/>
					<input
						type="search"
						value={searchValue}
						onChange={(event) => setSearchValue(event.target.value)}
						placeholder="Search exercise or muscle group"
						style={progressStyles.exerciseSearchInput}
						aria-label="Search exercise or muscle group"
					/>
				</div>
				<div
					style={progressStyles.exerciseFilterRow}
					role="group"
					aria-label="Filter exercises by muscle group"
				>
					{['All', ...muscleGroups].map((muscleGroup) => (
						<button
							key={muscleGroup}
							type="button"
							aria-pressed={selectedMuscleGroup === muscleGroup}
							onClick={() => setSelectedMuscleGroup(muscleGroup)}
							style={{
								...progressStyles.exerciseFilterChip,
								...(selectedMuscleGroup === muscleGroup
									? progressStyles.exerciseFilterChipActive
									: {}),
							}}
						>
							{muscleGroup}
						</button>
					))}
				</div>
			</div>

			<div style={progressStyles.exerciseGroupList}>
				{groupedEntries.map(([muscleGroup, groupExercises]) => (
					<div key={muscleGroup} style={progressStyles.exerciseGroupCard}>
						<div style={progressStyles.exerciseGroupHeader}>
							<h3 style={{ ...progressStyles.muscleGroupName, margin: 0 }}>
								{muscleGroup}
							</h3>
							<span style={progressStyles.exerciseTrackedCount}>
								{groupExercises.length} exercise{groupExercises.length === 1 ? '' : 's'}
							</span>
						</div>
						<div style={progressStyles.exerciseStatsList}>
							{groupExercises.map((exercise) => (
								<div
									key={exercise.exerciseId || exercise.name}
									style={progressStyles.exerciseStatCard}
								>
									<div style={progressStyles.exerciseStatLayout}>
										<div style={progressStyles.exerciseStatNameBlock}>
											<div style={progressStyles.exerciseStatTitleRow}>
												<h4 style={progressStyles.exerciseStatName}>
													{exercise.name}
												</h4>
												<button
													type="button"
													onClick={() => setSelectedExercise(exercise)}
													style={progressStyles.exerciseHistoryButton}
													aria-label={`View ${exercise.name} history`}
													title="Exercise history"
												>
													<FaHistory aria-hidden="true" />
												</button>
											</div>
											<p style={progressStyles.exerciseRange}>
												<span style={{ color: 'var(--blueLight, #159ce4)' }}>
													{formatWeight(exercise.lowestWeight)}
												</span>
												{' · '}
												<span style={{ color: 'var(--green, #80cc12)' }}>
													{formatWeight(exercise.highestWeight)}
												</span>
											</p>
										</div>
										<div style={progressStyles.exerciseVisualBlock}>
											<ProgressEllipseVisual
												progressPercent={exercise.progressPercent}
												progressStyles={progressStyles}
												label={null}
												size={56}
												stroke={5}
												valueFontSize={9}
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
			{groupedEntries.length === 0 && (
				<div style={progressStyles.statusCard}>
					<p style={progressStyles.statusText}>
						{searchValue.trim()
							? `No exercises found for "${searchValue.trim()}".`
							: 'No exercises match this muscle group.'}
					</p>
				</div>
			)}
			<ExerciseHistoryModal
				isOpen={Boolean(selectedExercise)}
				onClose={() => setSelectedExercise(null)}
				exerciseId={selectedExercise?.exerciseId}
				exerciseName={selectedExercise?.name || ''}
				BASE_URL={BASE_URL}
			/>
		</section>
	);
}
