export const NUTRITION_TYPES = ['water', 'meal', 'protein', 'vitamin'];
export const NUTRITION_ICON_KEYS = [...NUTRITION_TYPES, 'activity', 'droplet', 'coffee', 'heart', 'sun', 'zap'];

export const DEFAULT_NUTRITION_GOALS = {
	water: 8,
	meal: 4,
	protein: 2,
	vitamin: 2,
};

export const normalizeCustomNutritionName = (value) => {
	if (typeof value !== 'string') return null;
	const name = value.trim().replace(/\s+/g, ' ');
	return name.length > 0 && name.length <= 30 ? name : null;
};

export const isValidNutritionGoal = (value) =>
	Number.isInteger(value) && value >= 0 && value <= 999;

export const isValidNutritionIcon = (value) => NUTRITION_ICON_KEYS.includes(value);
