import React, { useContext, useMemo } from 'react';
import { createGoalsStyles } from './GoalsStyles';
import { GlobalContext } from '../../../context/GlobalContext';
import { colors } from '../../../styles/commonStyle';
import ProgressEllipseVisual from '../Progress/ProgressEllipseVisual';
import { getGoalStatus } from './goalStatus';

export default function GoalProgress({ goals = [] }) {
	const { mainColor } = useContext(GlobalContext);
	const goalsStyles = useMemo(() => createGoalsStyles(mainColor), [mainColor]);

	const completedGoals = useMemo(
		() => goals.filter((goal) => getGoalStatus(goal) === 'completed').length,
		[goals]
	);
	const inProgressGoals = useMemo(
		() => goals.filter((goal) => getGoalStatus(goal) === 'in-progress').length,
		[goals]
	);
	const notStartedGoals = goals.length - completedGoals - inProgressGoals;
	const totalGoals = goals.length;
	const completionPercent = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

	return (
		<div style={goalsStyles.goalProgress}>
			<div style={goalsStyles.goalProgressCard}>
				<ProgressEllipseVisual
					progressPercent={completionPercent}
					progressStyles={goalsStyles}
					size={90}
					stroke={8}
					valueFontSize={14}
					labelFontSize={8}
					label="Completed"
					centerContent={<><strong style={goalsStyles.ellipseProgressValue}>{completionPercent.toFixed(1)}%</strong><span style={goalsStyles.ellipseProgressLabel}>Completed</span></>}
				/>
				<div style={goalsStyles.goalProgressContext}>
					<div style={goalsStyles.goalProgressrow}>
						<span style={{ ...goalsStyles.goalProgressDott, backgroundColor: mainColor || colors.green }}></span>
						<h4 style={goalsStyles.goalProgressName}>Completed</h4>
						<div style={goalsStyles.goalProgressValue}><span style={{ color: mainColor || colors.green }}>{completedGoals}</span></div>
					</div>
					<div style={goalsStyles.goalProgressrow}>
						<span style={{ ...goalsStyles.goalProgressDott, backgroundColor: colors.blueLight }}></span>
						<h4 style={goalsStyles.goalProgressName}>In Progress</h4>
						<div style={goalsStyles.goalProgressValue}><span style={{ color: colors.blueLight }}>{inProgressGoals}</span></div>
					</div>
					<div style={goalsStyles.goalProgressrow}>
						<span style={{ ...goalsStyles.goalProgressDott, backgroundColor: colors.mutedText }}></span>
						<h4 style={goalsStyles.goalProgressName}>Not started</h4>
						<div style={goalsStyles.goalProgressValue}><span style={{ color: colors.mutedText }}>{notStartedGoals}</span></div>
					</div>
				</div>
			</div>
		</div>
	);
}
