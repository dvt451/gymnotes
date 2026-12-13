export const getGoalStatus = (goal) => {
	if (goal.progress?.isAchieved || (goal.goalType === 'skill' && goal.isCompleted)) return 'completed';
	if (goal.goalType === 'skill') return 'not-started';
	if (goal.goalType === 'weight') {
		return Number(goal.progress?.progressPercent) > 0 ? 'in-progress' : 'not-started';
	}
	if (goal.goalType === 'body') {
		return Number(goal.currentValue ?? goal.progress?.currentValue) > 0 ? 'in-progress' : 'not-started';
	}
	return Number(goal.progress?.highestWeight) > 0 || Number(goal.progress?.matchedReps) > 0
		? 'in-progress'
		: 'not-started';
};

export const isNearGoal = (goal) => {
	if (getGoalStatus(goal) === 'completed') return false;
	if (goal.goalType === 'weight') {
		const current = Number(goal.currentValue);
		const target = Number(goal.targetValue);
		return current > 0 && target > 0 && Math.abs(current - target) <= 5;
	}
	if (goal.goalType && goal.goalType !== 'exercise') return false;
	const current = Number(goal.progress?.highestWeight);
	const target = Number(goal.targetWeight);
	return current > 0 && target > 0 && Math.abs(target - current) <= 5;
};
