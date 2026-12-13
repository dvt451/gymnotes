import React, { useState } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import Popup from '../../../widgets/Popup';
import { NUTRITION_ICON_OPTIONS } from './nutritionIcons';

export default function NutritionGoalsSheet({
	mainColor,
	nutritionsStyle,
	fixedItems,
	nutritionGoals,
	customNutritions,
	onClose,
	onSave,
	onAddNutrition,
	onDeleteNutrition,
}) {
	const [goals, setGoals] = useState(() => ({
		...nutritionGoals,
		...Object.fromEntries(customNutritions.map((item) => [item._id, item.goal])),
	}));
	const [fixedNutritionItems, setFixedNutritionItems] = useState(fixedItems);
	const [customItems, setCustomItems] = useState(customNutritions);
	const [isAddingNutrition, setIsAddingNutrition] = useState(false);
	const [isDeletingNutrition, setIsDeletingNutrition] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [showAddForm, setShowAddForm] = useState(false);
	const [newNutritionName, setNewNutritionName] = useState('');
	const [newNutritionIcon, setNewNutritionIcon] = useState('activity');
	const [pendingDeleteId, setPendingDeleteId] = useState(null);
	const [error, setError] = useState('');

	const updateGoal = (key, change) => {
		setGoals((currentGoals) => ({
			...currentGoals,
			[key]: Math.max(0, Math.min(999, (currentGoals[key] || 0) + change)),
		}));
	};

	const handleAddNutrition = async (event) => {
		event.preventDefault();
		setError('');
		setIsAddingNutrition(true);
		try {
			const createdNutrition = await onAddNutrition({
				name: newNutritionName,
				icon: newNutritionIcon,
			});
			setCustomItems((currentItems) => [...currentItems, createdNutrition]);
			setGoals((currentGoals) => ({
				...currentGoals,
				[createdNutrition._id]: createdNutrition.goal,
			}));
			setNewNutritionName('');
			setNewNutritionIcon('activity');
			setShowAddForm(false);
		} catch (err) {
			setError(err.message || 'Could not add this nutrition.');
		} finally {
			setIsAddingNutrition(false);
		}
	};

	const handleSave = async () => {
		setError('');
		setIsSaving(true);
		try {
			await onSave(goals, customItems);
			onClose();
		} catch (err) {
			setError(err.message || 'Could not save your daily targets.');
		} finally {
			setIsSaving(false);
		}
	};

	const handleDeleteNutrition = async (item) => {
		setError('');
		setIsDeletingNutrition(true);
		try {
			await onDeleteNutrition(item.id);
			if (item.isCustom) {
				setCustomItems((currentItems) => currentItems.filter((nutrition) => nutrition._id !== item.id));
			} else {
				setFixedNutritionItems((currentItems) => currentItems.filter((nutrition) => nutrition.type !== item.id));
			}
			setGoals((currentGoals) => {
				const nextGoals = { ...currentGoals };
				if (item.isCustom) {
					delete nextGoals[item.id];
				} else {
					nextGoals[item.id] = 0;
				}
				return nextGoals;
			});
			setPendingDeleteId(null);
		} catch (err) {
			setError(err.message || 'Could not delete this nutrition.');
		} finally {
			setIsDeletingNutrition(false);
		}
	};

	const goalRows = [
		...fixedNutritionItems.map((item) => ({
			id: item.type,
			name: item.text,
			canDelete: true,
		})),
		...customItems.map((item) => ({
			id: item._id,
			name: item.name,
			isCustom: true,
			canDelete: true,
		})),
	];

	return (
		<Popup
			isOpen
			onClose={onClose}
			ariaLabel="Edit daily nutrition targets"
			closeDisabled={isSaving || isAddingNutrition || isDeletingNutrition}
			hideCloseButton
			popupStyleOverride={{ alignItems: 'flex-end', padding: 0 }}
			contentStyle={{
				width: '100%',
				maxWidth: '1200px',
				maxHeight: 'min(82dvh, 560px)',
				borderRadius: '20px 20px 0 0',
				borderBottom: 0,
			}}
			contentLayerStyle={{ backgroundColor: 'var(--app-card-color, #171a1f)' }}
			containerStyle={{
				padding: '0 15px calc(12px + env(safe-area-inset-bottom, 0px))',
				gap: 0,
			}}
		>
			<div style={nutritionsStyle.nutritionGoalSheet}>
				<div style={nutritionsStyle.nutritionSheetHandle} aria-hidden="true" />
				<div style={nutritionsStyle.nutritionSheetHeading}>
					<h2 style={nutritionsStyle.nutritionSheetTitle}>Edit Daily Targets</h2>
					<p style={nutritionsStyle.nutritionSheetDescription}>
						Adjust your daily nutrition goals:
					</p>
				</div>

				<div style={nutritionsStyle.nutritionGoalList}>
					{goalRows.map((item) => {
						const goal = goals[item.id] ?? 0;
						const isPendingDelete = pendingDeleteId === item.id;
						return (
							<div key={item.id} style={nutritionsStyle.nutritionGoalRow}>
								<span style={nutritionsStyle.nutritionGoalName}>{item.name}</span>
								{isPendingDelete ? (
									<div style={nutritionsStyle.nutritionGoalConfirmControls}>
										<button
											type="button"
											style={nutritionsStyle.nutritionGoalCancelButton}
											onClick={() => setPendingDeleteId(null)}
											disabled={isDeletingNutrition}
										>
											Cancel
										</button>
										<button
											type="button"
											style={nutritionsStyle.nutritionGoalDeleteConfirmButton}
											onClick={() => handleDeleteNutrition(item)}
											disabled={isDeletingNutrition}
										>
											{isDeletingNutrition ? 'Removing…' : 'Delete'}
										</button>
									</div>
								) : (
									<div style={nutritionsStyle.nutritionGoalControls}>
										<button
											type="button"
											style={{
												...nutritionsStyle.nutritionGoalStepButton,
												...(goal === 0 && nutritionsStyle.nutritionSheetDisabled),
											}}
											onClick={() => updateGoal(item.id, -1)}
											disabled={goal === 0 || isSaving || isAddingNutrition || isDeletingNutrition}
											aria-label={`Decrease ${item.name} daily target`}
										>
											−
										</button>
										<span style={nutritionsStyle.nutritionGoalValue}>{goal}</span>
										<button
											type="button"
											style={nutritionsStyle.nutritionGoalStepButton}
											onClick={() => updateGoal(item.id, 1)}
											disabled={goal >= 999 || isSaving || isAddingNutrition || isDeletingNutrition}
											aria-label={`Increase ${item.name} daily target`}
										>
											+
										</button>
										{item.canDelete && (
											<button
												type="button"
												style={nutritionsStyle.nutritionGoalDeleteButton}
												onClick={() => {
													setError('');
													setPendingDeleteId(item.id);
												}}
												disabled={isSaving || isAddingNutrition || isDeletingNutrition}
												aria-label={`Delete ${item.name}`}
											>
												<FiTrash2 aria-hidden="true" />
											</button>
										)}
									</div>
								)}
							</div>
						);
					})}
				</div>

				{showAddForm ? (
					<form style={nutritionsStyle.addNutritionForm} onSubmit={handleAddNutrition}>
						<span style={nutritionsStyle.nutritionIconPickerLabel}>Choose an icon</span>
						<div style={nutritionsStyle.nutritionIconPicker}>
							{NUTRITION_ICON_OPTIONS.map((option) => {
								const NutritionIcon = option.Icon;
								return (
									<button
										key={option.id}
										type="button"
										style={{
											...nutritionsStyle.nutritionIconOption,
											...(newNutritionIcon === option.id && nutritionsStyle.nutritionIconOptionSelected),
										}}
										onClick={() => setNewNutritionIcon(option.id)}
										disabled={isAddingNutrition || isSaving || isDeletingNutrition}
										aria-label={`${option.label} icon`}
										aria-pressed={newNutritionIcon === option.id}
									>
										{option.src ? (
											<img src={option.src} alt="" style={nutritionsStyle.nutritionItemImg} />
										) : (
											<NutritionIcon aria-hidden="true" />
										)}
									</button>
								);
							})}
						</div>
						<div style={nutritionsStyle.addNutritionInputRow}>
							<input
								type="text"
								maxLength={30}
								value={newNutritionName}
								onChange={(event) => setNewNutritionName(event.target.value)}
								placeholder="Nutrition name"
								aria-label="New nutrition name"
								style={nutritionsStyle.addNutritionInput}
								disabled={isAddingNutrition || isSaving || isDeletingNutrition}
							/>
							<button
								type="submit"
								style={{
									...nutritionsStyle.addNutritionSubmit,
									...(isAddingNutrition && nutritionsStyle.nutritionSheetDisabled),
								}}
								disabled={isAddingNutrition || isSaving || isDeletingNutrition}
							>
								{isAddingNutrition ? 'Adding…' : 'Add'}
							</button>
						</div>
					</form>
				) : (
					<button
						type="button"
						style={nutritionsStyle.addNutritionButton}
						onClick={() => {
							setError('');
							setShowAddForm(true);
						}}
						disabled={isSaving || isAddingNutrition || isDeletingNutrition}
					>
						<FiPlus aria-hidden="true" />
						Add nutrition
					</button>
				)}

				{error && <p role="alert" style={nutritionsStyle.nutritionSheetError}>{error}</p>}

				<button
					type="button"
					style={{
						...nutritionsStyle.nutritionSheetDone,
						backgroundColor: mainColor || 'var(--green)',
						...(isSaving && nutritionsStyle.nutritionSheetDisabled),
					}}
					onClick={handleSave}
					disabled={isSaving || isAddingNutrition || isDeletingNutrition}
				>
					{isSaving ? 'Saving…' : 'Done'}
				</button>
			</div>
		</Popup>
	);
}
