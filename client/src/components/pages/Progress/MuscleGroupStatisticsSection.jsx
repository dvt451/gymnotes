import React from 'react';
import {
	formatPercent,
	getValueStyle,
} from './progressUtils';

export default function MuscleGroupStatisticsSection({
	muscleGroups = [],
	progressStyles,
}) {
	const sortedGroups = [...muscleGroups].sort(
		(left, right) => Number(right.exercisesTracked > 0) - Number(left.exercisesTracked > 0)
	);

	return (
		<section style={progressStyles.section}>
			<div style={progressStyles.muscleStatsHeader}>
				<h2 style={progressStyles.muscleStatsTitle}>Muscle group statistics</h2>
				<span style={progressStyles.muscleStatsCount}>All ({muscleGroups.length})</span>
			</div>
			<div style={progressStyles.muscleGroupGrid}>
				{sortedGroups.map((group) => (
					<div key={group.muscleGroup} style={{
						...progressStyles.muscleGroupCard,
						...(group.progressPercent > 0 ? progressStyles.muscleGroupCardPositive : {}),
					}}>
						<div>
							<div style={progressStyles.muscleStatsCardHeader}>
								<h3 style={progressStyles.muscleGroupName}>{group.muscleGroup}</h3>
								{group.exercisesTracked > 0 && <span style={progressStyles.muscleStatsDot} aria-hidden="true" />}
							</div>
							<p style={progressStyles.subtitle}>
								{group.exercisesTracked} exercise{group.exercisesTracked === 1 ? '' : 's'} tracked
							</p>
						</div>
						<div style={progressStyles.muscleStatsValue}>
							<span style={progressStyles.statLabel}>Progress</span>
							<strong style={getValueStyle(progressStyles, group.progressPercent)}>{formatPercent(group.progressPercent)}</strong>
						</div>
					</div>
				))}
			</div>
		</section>
	);
}
