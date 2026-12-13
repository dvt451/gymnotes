import {
	FiActivity,
	FiCoffee,
	FiDroplet,
	FiHeart,
	FiSun,
	FiZap,
} from 'react-icons/fi';

export const NUTRITION_ICON_OPTIONS = [
	{ id: 'activity', label: 'Activity', Icon: FiActivity },
	{ id: 'droplet', label: 'Water drop', Icon: FiDroplet },
	{ id: 'coffee', label: 'Meal', Icon: FiCoffee },
	{ id: 'heart', label: 'Health', Icon: FiHeart },
	{ id: 'sun', label: 'Sun', Icon: FiSun },
	{ id: 'zap', label: 'Energy', Icon: FiZap },
];

export const NUTRITION_ICON_MAP = Object.fromEntries(
	NUTRITION_ICON_OPTIONS.map(({ id, Icon }) => [id, Icon])
);
