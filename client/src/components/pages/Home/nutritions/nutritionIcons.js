import {
	FiActivity,
	FiCoffee,
	FiDroplet,
	FiHeart,
	FiSun,
	FiZap,
} from 'react-icons/fi';
import nutritionBottle from '/img/nutritions/bottle.png';
import nutritionMeal from '/img/nutritions/meal.png';
import nutritionProtein from '/img/nutritions/protein.png';
import nutritionVitamin from '/img/nutritions/vitamin.png';

export const NUTRITION_ICON_OPTIONS = [
	{ id: 'water', label: 'Water', src: nutritionBottle },
	{ id: 'meal', label: 'Meal', src: nutritionMeal },
	{ id: 'protein', label: 'Protein', src: nutritionProtein },
	{ id: 'vitamin', label: 'Vitamin', src: nutritionVitamin },
	{ id: 'activity', label: 'Activity', Icon: FiActivity },
	{ id: 'droplet', label: 'Water drop', Icon: FiDroplet },
	{ id: 'coffee', label: 'Coffee', Icon: FiCoffee },
	{ id: 'heart', label: 'Health', Icon: FiHeart },
	{ id: 'sun', label: 'Sun', Icon: FiSun },
	{ id: 'zap', label: 'Energy', Icon: FiZap },
];

export const NUTRITION_ICON_MAP = Object.fromEntries(
	NUTRITION_ICON_OPTIONS.map((option) => [option.id, option])
);
