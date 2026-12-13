import React, { useContext, useEffect, useMemo, useState } from 'react';
import { GlobalContext } from '../../../context/GlobalContext';
import { createGoalsStyles } from './GoalsStyles';
import { colors, toRem } from '../../../styles/commonStyle';
import { FaTrash } from 'react-icons/fa';
import { getGoalStatus } from './goalStatus';

export default function GoalCard({ goal, onDelete, onUpdateGoal, onUpdateWeight, editState }) {
	const { mainColor } = useContext(GlobalContext);
	const goalsStyles = useMemo(() => createGoalsStyles(mainColor), [mainColor]);
	const [draftBodyValue, setDraftBodyValue] = useState(goal.currentValue ?? goal.progress?.currentValue ?? '');
	const [isSavingBody, setIsSavingBody] = useState(false);
	const [isSavingSkill, setIsSavingSkill] = useState(false);
	const [draftTarget, setDraftTarget] = useState(goal.targetValue ?? '');
	const [fieldError, setFieldError] = useState('');

	useEffect(() => {
		setDraftBodyValue(goal.currentValue ?? goal.progress?.currentValue ?? '');
		setDraftTarget(goal.targetValue ?? '');
	}, [goal.currentValue, goal.progress?.currentValue, goal.targetValue]);

	const goalType = goal.goalType || 'exercise';
	const isBodyGoal = goalType === 'body';
	const isWeightGoal = goalType === 'weight';
	const isSkillGoal = goalType === 'skill';
	const status = getGoalStatus(goal);

	const currentWeight = Number(goal.progress?.highestWeight ?? 0);
	const weightProgressPercent = goal.progress?.weightProgressPercent ?? goal.progress?.progressPercent ?? 0;
	const targetWeight = Number(goal.targetWeight ?? 0);
	const targetReps = Number(goal.targetReps ?? 0);
	const bestRepsAtTargetWeight = Number(goal.progress?.bestRepsAtTargetWeight ?? 0);
	const repsProgressPercent = Number(goal.progress?.repsProgressPercent ?? 0);

	const weightAchieved = currentWeight >= targetWeight;
	const goalAchieved = status === 'completed';

	const bodyTargetValue = Number(goal.targetValue ?? 0);
	const bodyCurrentValue = Number(goal.currentValue ?? goal.progress?.currentValue ?? 0);
	const bodyProgressPercent = isWeightGoal ? Number(goal.progress?.progressPercent ?? 0) : bodyTargetValue > 0 ? Math.min(100, Math.round((bodyCurrentValue / bodyTargetValue) * 100)) : 0;
	const bodyAchieved = goalAchieved;
	const skillAchieved = Boolean(goal.isCompleted ?? goal.progress?.isAchieved);

	const handleSaveBodyValue = async () => {
		const normalizedInput = String(draftBodyValue).trim().replace(',', '.');
		const newValue = Number(normalizedInput);

		if (!normalizedInput || !Number.isFinite(newValue) || newValue <= 0) {
			setFieldError('Enter a valid current value.');
			return;
		}

		setFieldError('');
		setIsSavingBody(true);
		try {
			if (isWeightGoal) await onUpdateWeight(newValue);
			else await onUpdateGoal(goal._id, { currentValue: newValue });
		} catch {
			// The page displays the request error.
		} finally {
			setIsSavingBody(false);
		}
	};

	const handleSaveTarget = async () => {
		const value = Number(String(draftTarget).trim().replace(',', '.'));
		if (!Number.isFinite(value) || value <= 0) {
			setFieldError('Enter a valid target weight.');
			return;
		}
		setFieldError('');
		setIsSavingBody(true);
		try {
			await onUpdateGoal(goal._id, { targetValue: value });
		} catch {
			// The page displays the request error.
		} finally {
			setIsSavingBody(false);
		}
	};

	const handleBodyValueKeyDown = (event) => {
		if (event.key === 'Enter') {
			event.preventDefault();
			handleSaveBodyValue();
		}
	};

	const handleToggleSkill = async () => {
		setIsSavingSkill(true);
		try {
			await onUpdateGoal(goal._id, { isCompleted: !skillAchieved });
		} catch {
			// The page displays the request error.
		} finally {
			setIsSavingSkill(false);
		}
	};

	return (
		<div style={goalsStyles.goalCard}>
			<div style={goalsStyles.goalHeader}>
				<div>
					<h3 style={goalsStyles.goalTitle}>{goal.bodyPart || goal.exerciseName}</h3>
					{goal.notes && <p style={goalsStyles.cardMetaLabel}>{goal.notes}</p>}
				</div>
				<div style={{
					display: 'flex',
					gap: toRem(8),
					alignItems: 'center',
					flexWrap: 'nowrap',
				}}>
					<span
						style={{
							...goalsStyles.statusBadge,
							backgroundColor: goalAchieved
								? `color-mix(in srgb, ${mainColor} 8%, transparent)`
								: 'color-mix(in srgb, var(--blueLight) 8%, transparent)',
							color: goalAchieved ? mainColor : colors.blueLight,
							borderColor: goalAchieved ? mainColor : colors.blueLight,
						}}
					>
						{goalAchieved ? 'Completed' : status === 'not-started' ? 'Not started' : 'In Progress'}

					</span>
					{editState && <button
						type="button"
						style={goalsStyles.deleteButton}
						onClick={() => onDelete(goal._id)}
						aria-label={`Delete ${goal.bodyPart || goal.exerciseName} goal`}
					>
						<FaTrash />
					</button>}
				</div>
			</div>

			{isBodyGoal || isWeightGoal ? (
				<>
					<div style={goalsStyles.goalMeta}>
						<div style={goalsStyles.metaItem}>
							<span style={goalsStyles.cardMetaLabel}>Current</span>
							{editState ? <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
								<input
									type="text"
									inputMode="decimal"
									value={draftBodyValue}
									onChange={(event) => setDraftBodyValue(event.target.value)}
									onKeyDown={handleBodyValueKeyDown}
									aria-label={`Current ${isWeightGoal ? 'weight' : 'measurement'}`}
									disabled={isSavingBody}
									style={{ ...goalsStyles.input, flex: '0 1 70px', minWidth: 0 }}
								/>
								<button type="button" onClick={handleSaveBodyValue} disabled={isSavingBody} style={goalsStyles.saveButton}>Save</button>
							</div> :
								<strong style={goalsStyles.metaValue}>{bodyCurrentValue} {goal.measurementUnit || 'kg'}</strong>
							}
						</div>
						<div style={goalsStyles.metaItem}>
							<span style={goalsStyles.cardMetaLabel}>Target</span>
							{editState && isWeightGoal ? <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
								<input type="text" inputMode="decimal" value={draftTarget} onChange={(event) => setDraftTarget(event.target.value)}
									aria-label="Target weight" disabled={isSavingBody} style={{ ...goalsStyles.input, flex: '0 1 70px', minWidth: 0 }} />
								<button type="button" onClick={handleSaveTarget} disabled={isSavingBody} style={goalsStyles.saveButton}>Save</button>
							</div> : <strong style={goalsStyles.metaValue}>{bodyTargetValue} {goal.measurementUnit || 'kg'}</strong>}
						</div>
					</div>
					<div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
						<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
							<span style={goalsStyles.cardMetaLabel}>Progress</span>
							<span style={goalsStyles.progressPercent}>{bodyProgressPercent}%</span>
						</div>
						<div style={goalsStyles.progressBar}>
							<div style={{ ...goalsStyles.progressFill, backgroundColor: bodyAchieved ? mainColor || colors.green : colors.blueLight, width: `${bodyProgressPercent}%` }} />
						</div>
					</div>
				</>
			) : isSkillGoal ? (
				<div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
					<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
						<span style={goalsStyles.cardMetaLabel}>Status</span>
						<span style={goalsStyles.progressPercent}>{skillAchieved ? 'Done' : 'Undone'}</span>
					</div>
					<div style={goalsStyles.progressBar}>
						<div style={{ ...goalsStyles.progressFill, backgroundColor: skillAchieved ? mainColor || colors.green : colors.blueLight, width: `${skillAchieved ? 100 : 0}%` }} />
					</div>
				</div>
			) : (
				<>
					<div style={goalsStyles.goalMeta}>
						<div style={goalsStyles.metaItem}>
							<span style={goalsStyles.cardMetaLabel}>Current</span>
							<strong style={goalsStyles.metaValue}>
								{`${goal.progress?.highestWeight ? `${goal.progress.highestWeight} kg` : '0 kg'} × ${goal.progress?.matchedReps ?? goal.progress?.matchedSets ?? 0} reps`}
							</strong>
						</div>
						<div style={goalsStyles.metaItem}>
							<span style={goalsStyles.cardMetaLabel}>Target</span>
							<strong style={goalsStyles.metaValue}>
								{`${goal.targetWeight} kg × ${goal.targetReps} reps`}
							</strong>
						</div>

					</div>

					<div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
						<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
							<span style={goalsStyles.cardMetaLabel}>Weight progress</span>
							<span style={goalsStyles.progressPercent}>{weightProgressPercent}%</span>
						</div>
						<div style={goalsStyles.progressBar}>
							<div style={{ ...goalsStyles.progressFill, backgroundColor: weightAchieved ? mainColor || colors.green : colors.blueLight, width: `${weightProgressPercent}%` }} />
						</div>
						{weightAchieved && (
							<>
								<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '4px' }}>
									<span style={goalsStyles.cardMetaLabel}>Reps at target weight</span>
									<span style={goalsStyles.progressPercent}>{bestRepsAtTargetWeight}/{targetReps}</span>
								</div>
								<div style={goalsStyles.progressBar}>
									<div
										style={{
											...goalsStyles.progressFill,
											backgroundColor: bestRepsAtTargetWeight >= targetReps ? mainColor || colors.green : colors.blueLight,
											width: `${repsProgressPercent}%`,
										}}
									/>
								</div>
							</>
						)}
						{fieldError && <p role="alert" style={goalsStyles.errorText}>{fieldError}</p>}
					</div>
				</>
			)}

			{goal.progress?.achievedAt && (
				<p style={{ opacity: 0.75, margin: 0 }}>
					Achieved on {new Date(goal.progress.achievedAt).toLocaleDateString()}
				</p>
			)}

			{editState && <div style={goalsStyles.actionRow}>

				{isSkillGoal && (
					<button type="button" style={{
						...goalsStyles.newGoalAddButton,
						padding: '10px 20px',
						border: `${toRem(1)} solid ${skillAchieved ? colors.blueLight : (mainColor || colors.green)}`,
						backgroundColor: skillAchieved ? colors.blueLight : mainColor || colors.green
					}} onClick={handleToggleSkill} disabled={isSavingSkill}>
						{skillAchieved ? 'Mark not done' : 'Mark done'}
					</button>
				)}
			</div>}
		</div>
	);
}
