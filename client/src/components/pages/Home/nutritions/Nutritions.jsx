import React, { useState, useEffect, useContext, useCallback } from 'react';
import { createNutritionsStyle } from './nutritionsStyle';
import { colors } from '../../../../styles/commonStyle';
import nutritionBottle from '/img/nutritions/bottle.png';
import nutritionMeal from '/img/nutritions/meal.png';
import nutritionProtein from '/img/nutritions/protein.png';
import nutritionVitamin from '/img/nutritions/vitamin.png';
import { getToken } from '../../../utils/getToken';
import { AuthContext } from '../../../../context/AuthContext';
import NutritionControls from './NutritionControls';
import NutritionGoalsSheet from './NutritionGoalsSheet';
import { NUTRITION_ICON_MAP } from './nutritionIcons';
import { GlobalContext } from '../../../../context/GlobalContext';
import InlineSpinner from '../../../widgets/InlineSpinner';
import { createHomeStyle } from '../homeStyles';

const DEFAULT_NUTRITION_GOALS = {
	water: 8,
	meal: 4,
	protein: 2,
	vitamin: 2,
};

const FIXED_NUTRITION_ITEMS = [
	{ type: 'water', img: nutritionBottle, text: 'Water' },
	{ type: 'meal', img: nutritionMeal, text: 'Meal' },
	{ type: 'protein', img: nutritionProtein, text: 'Protein' },
	{ type: 'vitamin', img: nutritionVitamin, text: 'Vitamin' },
];

export default function Nutritions() {
	const { BASE_URL } = useContext(AuthContext);
	const { mainColor } = useContext(GlobalContext);
	const [isGoalsEditorOpen, setIsGoalsEditorOpen] = useState(false);
	const [nutritions, setNutritions] = useState({
		water: 0,
		meal: 0,
		protein: 0,
		vitamin: 0,
	});
	const [nutritionGoals, setNutritionGoals] = useState(DEFAULT_NUTRITION_GOALS);
	const [customNutritions, setCustomNutritions] = useState([]);
	const [hiddenNutritionTypes, setHiddenNutritionTypes] = useState([]);
	const [isInitialLoading, setIsInitialLoading] = useState(true);
	const [loading, setLoading] = useState(false);
	const [activeNutritionType, setActiveNutritionType] = useState('');
	const [activeNutritionMode, setActiveNutritionMode] = useState('');

	const nutritionsStyle = createNutritionsStyle(mainColor);
	const homeStyle = createHomeStyle(mainColor);

	const applyNutritionData = useCallback((data) => {
		setNutritions(data.nutritions || {});
		setNutritionGoals({ ...DEFAULT_NUTRITION_GOALS, ...data.nutritionGoals });
		setCustomNutritions(data.customNutritions || []);
		setHiddenNutritionTypes(data.hiddenNutritionTypes || []);
	}, []);

	const fetchNutritions = useCallback(async () => {
		setIsInitialLoading(true);

		try {
			const token = await getToken();
			const res = await fetch(`${BASE_URL}/api/nutritions`, {
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});

			if (!res.ok) {
				throw new Error('Failed to load nutritions');
			}

			applyNutritionData(await res.json());
		} catch (err) {
			console.error('Failed to load nutritions:', err);
		} finally {
			setIsInitialLoading(false);
		}
	}, [BASE_URL, applyNutritionData]);

	useEffect(() => {
		fetchNutritions();
	}, [fetchNutritions]);

	const updateNutrition = async (type, mode) => {
		try {
			setLoading(true);
			setActiveNutritionType(type);
			setActiveNutritionMode(mode);
			const token = await getToken();

			const res = await fetch(`${BASE_URL}/api/nutritions/${mode}`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({ type }),
			});

			const data = await res.json();
			if (!res.ok) {
				throw new Error(data.message || 'Failed to update nutrition');
			}

			applyNutritionData(data);
		} catch (err) {
			console.error(`Failed to ${mode} nutrition:`, err);
			alert(`Error: ${err.message}`);
		} finally {
			setLoading(false);
			setActiveNutritionType('');
			setActiveNutritionMode('');
		}
	};

	const addCustomNutrition = async ({ name, icon }) => {
		const token = await getToken();
		const res = await fetch(`${BASE_URL}/api/nutritions/custom`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({ name, icon }),
		});
		let data;
		try {
			data = await res.json();
		} catch {
			throw new Error(`Nutrition API returned an invalid response (HTTP ${res.status}).`);
		}
		if (!res.ok) {
			throw new Error(`${data.message || 'Failed to add nutrition'} (HTTP ${res.status})`);
		}
		if (!data.customNutrition?._id) {
			throw new Error('Nutrition API did not return the created item. Check that the server is updated.');
		}

		setCustomNutritions((currentItems) => [...currentItems, data.customNutrition]);
		return data.customNutrition;
	};

	const deleteNutrition = async (id) => {
		const token = await getToken();
		const isDefaultNutrition = FIXED_NUTRITION_ITEMS.some((item) => item.type === id);
		const endpoint = isDefaultNutrition
			? `${BASE_URL}/api/nutritions/${encodeURIComponent(id)}`
			: `${BASE_URL}/api/nutritions/custom/${encodeURIComponent(id)}`;
		const res = await fetch(endpoint, {
			method: 'DELETE',
			headers: {
				Authorization: `Bearer ${token}`,
			},
		});
		const data = await res.json();
		if (!res.ok) {
			throw new Error(data.message || 'Failed to delete nutrition');
		}

		applyNutritionData(data);
	};

	const saveNutritionGoals = async (goals, customItems) => {
		const token = await getToken();
		const fixedGoals = Object.fromEntries(
			Object.keys(DEFAULT_NUTRITION_GOALS).map((type) => [type, goals[type]])
		);
		const customGoals = customItems.map((item) => ({
			id: item._id,
			goal: goals[item._id],
		}));
		const res = await fetch(`${BASE_URL}/api/nutritions/goals`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({ goals: fixedGoals, customGoals }),
		});
		const data = await res.json();
		if (!res.ok) {
			throw new Error(data.message || 'Failed to save nutrition goals');
		}

		applyNutritionData(data);
	};

	const nutritionItems = [
		...FIXED_NUTRITION_ITEMS.filter((item) => !hiddenNutritionTypes.includes(item.type)).map((item) => ({
			...item,
			goal: nutritionGoals[item.type] ?? DEFAULT_NUTRITION_GOALS[item.type],
		})),
		...customNutritions.map((item) => ({
			type: item._id,
			text: item.name,
			icon: item.icon,
			goal: item.goal,
		})),
	];

	return (
		<section style={homeStyle.section} aria-labelledby="nutrition-section-title">
			<div style={homeStyle.sectionHeader}>
				<h2 id="nutrition-section-title" style={homeStyle.sectionTitle}>Nutritions</h2>
				<NutritionControls onEditTargets={() => setIsGoalsEditorOpen(true)} />
			</div>

			{isInitialLoading ? (
				<div style={nutritionsStyle.nutritionsList}>
					{FIXED_NUTRITION_ITEMS.map((item) => (
						<div
							key={`nutrition-skeleton-${item.type}`}
							style={{ ...nutritionsStyle.nutritionItem, minHeight: '96px' }}
						>
							<div className="ui-skeleton" style={{ width: '100%', height: '26px', borderRadius: '8px' }} />
							<div className="ui-skeleton" style={{ width: '100%', height: '32px', borderRadius: '9px', marginTop: 'auto' }} />
						</div>
					))}
				</div>
			) : (
				<div style={nutritionsStyle.nutritionsList}>
					{nutritionItems.map((item) => {
						const isItemLoading = loading && activeNutritionType === item.type;
						const count = nutritions[item.type] ?? customNutritions.find(
							(customItem) => customItem._id === item.type
						)?.count ?? 0;
						const NutritionIcon = NUTRITION_ICON_MAP[item.icon] || NUTRITION_ICON_MAP.activity;

						return (
							<div key={item.type} style={nutritionsStyle.nutritionItem}>
								<div style={nutritionsStyle.nutritionItemHeader}>
									{item.img ? (
										<img src={item.img} alt="" style={nutritionsStyle.nutritionItemImg} />
									) : (
										<NutritionIcon
											aria-hidden="true"
											style={{
												...nutritionsStyle.nutritionItemImg,
												color: mainColor || colors.green,
											}}
										/>
									)}
									<div style={nutritionsStyle.nutritionItemText}>
										<span>{item.text}</span>
										<span style={nutritionsStyle.nutritionGoal}>Goal: {item.goal}</span>
									</div>
									<div style={nutritionsStyle.nutritionItemNumber}>{count}</div>
								</div>
								<div style={nutritionsStyle.nutritionActions}>
									{['decrement', 'increment'].map((mode) => {
										const isActiveAction = isItemLoading && activeNutritionMode === mode;
										const isDisabled = loading || (mode === 'decrement' && count === 0);
										return (
											<button
												key={mode}
												type="button"
												style={{
													...nutritionsStyle.nutritionItemButton,
													...(mode === 'increment' && nutritionsStyle.nutritionItemAddButton),
													...(isDisabled && nutritionsStyle.nutritionSheetDisabled),
												}}
												onClick={() => updateNutrition(item.type, mode)}
												disabled={isDisabled}
												aria-label={`${mode === 'increment' ? 'Add' : 'Remove'} ${item.text.toLowerCase()} count`}
												title={`${mode === 'increment' ? 'Add' : 'Remove'} ${item.text.toLowerCase()}`}
											>
												{isActiveAction ? (
													<InlineSpinner size={18} thickness={2.5} color={colors.black} />
												) : mode === 'increment' ? '+' : '−'}
											</button>
										);
									})}
								</div>
							</div>
						);
					})}
				</div>
			)}

			{isGoalsEditorOpen && (
				<NutritionGoalsSheet
					mainColor={mainColor}
					nutritionsStyle={nutritionsStyle}
					fixedItems={FIXED_NUTRITION_ITEMS.filter((item) => !hiddenNutritionTypes.includes(item.type))}
					nutritionGoals={nutritionGoals}
					customNutritions={customNutritions}
					onClose={() => setIsGoalsEditorOpen(false)}
					onSave={saveNutritionGoals}
					onAddNutrition={addCustomNutrition}
					onDeleteNutrition={deleteNutrition}
				/>
			)}
		</section>
	);
}
