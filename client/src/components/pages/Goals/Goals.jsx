import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Header from '../../widgets/Header';
import Footer from '../../widgets/Footer';
import { AuthContext } from '../../../context/AuthContext';
import { GlobalContext } from '../../../context/GlobalContext';
import { createGoalsStyles } from './GoalsStyles';
import GoalForm from './GoalForm';
import GoalsList from './GoalsList';
import GoalProgress from './GoalProgress';
import Popup from '../../widgets/Popup';
import { getGoalStatus, isNearGoal } from './goalStatus';
import { FaPen } from 'react-icons/fa';

const initialFormState = {
	goalType: 'exercise',
	exerciseUserLibraryId: '',
	targetWeight: '',
	targetReps: '1',
	bodyPart: '',
	measurementUnit: 'cm',
	targetValue: '',
	currentWeight: '',
	skillName: '',
	notes: '',
};

export default function Goals() {
	const { BASE_URL, user, setUser } = useContext(AuthContext);
	const getToken = useCallback(() => localStorage.getItem('token'), []);
	const { mainColor } = useContext(GlobalContext);
	const goalsStyles = useMemo(() => createGoalsStyles(mainColor), [mainColor]);
	const [goals, setGoals] = useState([]);
	const [libraryExercises, setLibraryExercises] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [libraryLoading, setLibraryLoading] = useState(true);
	const [error, setError] = useState('');
	const [libraryError, setLibraryError] = useState('');
	const [formState, setFormState] = useState(initialFormState);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [newGoalPopUpState, setNewGoalPopUpState] = useState(false);
	const [editState, setEditState] = useState(false);
	const [filter, setFilter] = useState('all');
	const hasWeightGoal = goals.some((goal) => goal.goalType === 'weight');
	const filteredGoals = goals.filter((goal) => {
		if (filter === 'near') return isNearGoal(goal);
		if (filter === 'all') return true;
		return getGoalStatus(goal) === filter;
	});

	const saveProfileWeight = async (value) => {
		const weight = Number(String(value).trim().replace(',', '.'));
		if (!Number.isFinite(weight) || weight <= 0) throw new Error('Enter a valid current weight.');
		const response = await fetch(`${BASE_URL}/api/auth/profile`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken?.()}` },
			body: JSON.stringify({ weight }),
		});
		const data = await response.json();
		if (!response.ok) throw new Error(data.message || 'Failed to update current weight');
		return data.user;
	};
	const loadGoals = useCallback(async () => {
		setIsLoading(true);
		setError('');

		try {
			const token = getToken?.();
			const response = await fetch(`${BASE_URL}/api/goals`, {
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});

			if (!response.ok) {
				throw new Error('Failed to load goals');
			}

			const data = await response.json();
			setGoals(data.goals || []);
		} catch (err) {
			setError(err.message || 'Failed to load goals');
		} finally {
			setIsLoading(false);
		}
	}, [BASE_URL, getToken]);

	const loadExerciseLibrary = useCallback(async () => {
		setLibraryLoading(true);
		setLibraryError('');

		try {
			const token = getToken?.();
			const response = await fetch(`${BASE_URL}/api/exercise-library`, {
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});

			if (!response.ok) {
				const data = await response.json();
				throw new Error(data.message || 'Failed to load exercise library');
			}

			const data = await response.json();
			setLibraryExercises(Array.isArray(data.userExercises) ? data.userExercises : []);
		} catch (err) {
			setLibraryError(err.message || 'Failed to load exercise library');
		} finally {
			setLibraryLoading(false);
		}
	}, [BASE_URL, getToken]);

	useEffect(() => {
		loadGoals();
		loadExerciseLibrary();
	}, [loadGoals, loadExerciseLibrary]);

	const handleInputChange = (event) => {
		const { name, value } = event.target;
		setFormState((prev) => ({ ...prev, [name]: value }));
	};

	const handleSelectChange = (value) => {
		setFormState((prev) => ({ ...prev, exerciseUserLibraryId: value }));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		const goalType = formState.goalType || 'exercise';

		if (goalType === 'exercise') {
			if (!formState.exerciseUserLibraryId) {
				setError('Please choose an exercise from your library.');
				return;
			}
			if (!String(formState.targetWeight).trim()) {
				setError('Target weight is required.');
				return;
			}
			if (!String(formState.targetReps).trim()) {
				setError('Target reps are required.');
				return;
			}
			const selectedExercise = libraryExercises.find(
				(item) => String(item._id) === String(formState.exerciseUserLibraryId)
			);
			if (!selectedExercise) {
				setError('Please choose a valid exercise from your library.');
				return;
			}
		}

		if (goalType === 'body') {
			if (!String(formState.bodyPart).trim()) {
				setError('Body part is required.');
				return;
			}
			if (!String(formState.targetValue).trim()) {
				setError('Target value is required.');
				return;
			}
		}

		if (goalType === 'weight') {
			if (hasWeightGoal) {
				setError('You already have a body weight goal.');
				return;
			}
			if (!Number.isFinite(Number(formState.currentWeight)) || Number(formState.currentWeight) <= 0 ||
				!Number.isFinite(Number(formState.targetValue)) || Number(formState.targetValue) <= 0) {
				setError('Enter valid current and target weights.');
				return;
			}
		}

		if (goalType === 'skill') {
			if (!String(formState.skillName).trim()) {
				setError('Skill or trick name is required.');
				return;
			}
		}

		const payload = {
			goalType,
			notes: formState.notes,
		};

		if (goalType === 'exercise') {
			payload.exerciseUserLibraryId = formState.exerciseUserLibraryId;
			payload.exerciseName = libraryExercises.find(
				(item) => String(item._id) === String(formState.exerciseUserLibraryId)
			)?.name || formState.exerciseUserLibraryId;
			payload.targetWeight = Number(formState.targetWeight);
			payload.targetReps = Number(formState.targetReps) || 1;
			payload.targetSets = 1;
		} else if (goalType === 'body') {
			payload.bodyPart = formState.bodyPart;
			payload.measurementUnit = 'cm';
			payload.targetValue = Number(formState.targetValue);
		} else if (goalType === 'weight') {
			payload.targetValue = Number(formState.targetValue);
		} else {
			payload.skillName = formState.skillName;
		}

		setIsSubmitting(true);
		setError('');

		let updatedProfile;
		try {
			if (goalType === 'weight' && Number(formState.currentWeight) !== Number(user?.user?.weight)) {
				updatedProfile = await saveProfileWeight(formState.currentWeight);
			}
			const token = getToken?.();
			const response = await fetch(`${BASE_URL}/api/goals`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify(payload),
			});

			if (!response.ok) {
				const data = await response.json();
				throw new Error(data.message || 'Failed to create goal');
			}

			const data = await response.json();
			setGoals((prev) => [data.goal, ...prev]);
			setFormState(initialFormState);
			setNewGoalPopUpState(false);
		} catch (err) {
			setError(`${err.message || 'Failed to create goal'}${updatedProfile ? ' Your profile weight was updated.' : ''}`);
		} finally {
			if (updatedProfile) setUser((previous) => ({ ...previous, user: { ...previous.user, ...updatedProfile } }));
			setIsSubmitting(false);
		}
	};

	const handleDelete = async (goalId) => {
		try {
			const token = getToken?.();
			const response = await fetch(`${BASE_URL}/api/goals/${goalId}`, {
				method: 'DELETE',
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});

			if (!response.ok) {
				const data = await response.json();
				throw new Error(data.message || 'Failed to delete goal');
			}

			setGoals((prev) => prev.filter((goal) => goal._id !== goalId));
		} catch (err) {
			setError(err.message || 'Failed to delete goal');
		}
	};

	const handleUpdateGoal = async (goalId, updatePayload) => {
		try {
			const token = getToken?.();
			const response = await fetch(`${BASE_URL}/api/goals/${goalId}`, {
				method: 'PATCH',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify(updatePayload),
			});

			if (!response.ok) {
				const data = await response.json();
				throw new Error(data.message || 'Failed to update goal');
			}

			const data = await response.json();
			setGoals((prev) => prev.map((goal) => (goal._id === goalId ? data.goal : goal)));
			return data.goal;
		} catch (err) {
			setError(err.message || 'Failed to update goal');
			throw err;
		}
	};

	const handleUpdateWeight = async (value) => {
		try {
			setError('');
			const updatedProfile = await saveProfileWeight(value);
			setUser((previous) => ({ ...previous, user: { ...previous.user, ...updatedProfile } }));
			await loadGoals();
		} catch (err) {
			setError(err.message || 'Failed to update current weight');
			throw err;
		}
	};

	return (
		<>
			<div style={{ position: 'relative', zIndex: 1, flex: 1 }}>
				<Header />
				<main style={goalsStyles.page}>
					<section style={goalsStyles.section}>
						<div style={goalsStyles.pageHeader}>
							<div>
								<h1 style={goalsStyles.pageTitle}>My Goals</h1>
								<p style={goalsStyles.pageSubtitle}>
									{isLoading ? 'Loading goals...' : `${goals.length} ${goals.length === 1 ? 'goal' : 'goals'}`}
								</p>
							</div>
							<div style={goalsStyles.pageHeaderActions}>
								{!isLoading && goals.length > 0 && (
									<button type="button" style={goalsStyles.editButton} aria-pressed={editState} onClick={() => setEditState((current) => !current)}>
										<FaPen aria-hidden="true" /> {editState ? 'Done editing' : 'Edit goals'}
									</button>
								)}
								<button type="button" style={goalsStyles.addButton} onClick={() => {
									setError('');
									setFormState({ ...initialFormState, currentWeight: user?.user?.weight?.toString() || '' });
									setNewGoalPopUpState(true);
								}}>+ New Goal</button>
							</div>
						</div>
						<GoalProgress goals={goals} />
						<div style={goalsStyles.filterRow} role="group" aria-label="Filter goals">
							{[['all', 'All'], ['in-progress', 'In Progress'], ['near', 'Near Goal'], ['completed', 'Completed']].map(([value, label]) => (
								<button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}
									title={value === 'near' ? 'Within 5 kg of the target' : undefined}
									style={{ ...goalsStyles.filterButton, ...(filter === value ? goalsStyles.filterButtonActive : {}) }}>
									{label}
								</button>
							))}
						</div>
						{error && !newGoalPopUpState && <p role="alert" style={goalsStyles.errorText}>{error}</p>}
						<GoalsList
							goals={filteredGoals}
							isLoading={isLoading}
							onDelete={handleDelete}
							onUpdateGoal={handleUpdateGoal}
							onUpdateWeight={handleUpdateWeight}
							editState={editState}
							isFiltered={filter !== 'all'}
						/>
					</section>
					<Popup isOpen={newGoalPopUpState} onClose={() => setNewGoalPopUpState(false)}>
						{/* Goal Form */}
						<GoalForm
							formState={formState}
							libraryExercises={libraryExercises}
							libraryLoading={libraryLoading}
							libraryError={libraryError}
							hasWeightGoal={hasWeightGoal}
							error={error}
							isSubmitting={isSubmitting}
							onInputChange={handleInputChange}
							onSelectChange={handleSelectChange}
							onSubmit={handleSubmit}
						/>
					</Popup>
				</main>
				<Footer />
			</div>
		</>
	);
}
