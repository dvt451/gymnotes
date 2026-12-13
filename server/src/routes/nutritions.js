import express from 'express';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';
import {
	DEFAULT_NUTRITION_GOALS,
	isValidNutritionGoal,
	isValidNutritionIcon,
	NUTRITION_TYPES,
	normalizeCustomNutritionName,
} from '../utils/nutrition.js';

const router = express.Router();
const fixedNutritionNames = {
	water: 'Water',
	meal: 'Meal',
	protein: 'Protein',
	vitamin: 'Vitamin',
};

router.use(authMiddleware);

async function checkAndResetNutrition(user) {
	const now = new Date();
	const today = now.toISOString().split('T')[0];

	if (!user.lastNutritionReset) {
		user.lastNutritionReset = now;
		user.nutritions = { water: 0, meal: 0, protein: 0, vitamin: 0 };
		user.customNutritions.forEach((item) => { item.count = 0; });
		await user.save();
		return true;
	}

	const lastResetDay = user.lastNutritionReset.toISOString().split('T')[0];
	if (lastResetDay !== today) {
		user.nutritions = { water: 0, meal: 0, protein: 0, vitamin: 0 };
		user.customNutritions.forEach((item) => { item.count = 0; });
		user.lastNutritionReset = now;
		await user.save();
		return true;
	}

	return false;
}

function nutritionResponse(user) {
	return {
		success: true,
		nutritions: user.nutritions,
		nutritionGoals: user.nutritionGoals || DEFAULT_NUTRITION_GOALS,
		hiddenNutritionTypes: user.hiddenNutritionTypes || [],
		customNutritions: user.customNutritions.map((item) => ({
			_id: item._id.toString(),
			name: item.name,
			icon: item.icon || 'activity',
			goal: item.goal,
			count: item.count,
		})),
	};
}

function getNutritionCounter(user, type) {
	if (NUTRITION_TYPES.includes(type)) {
		if (user.hiddenNutritionTypes?.includes(type)) return null;
		return {
			value: user.nutritions[type] || 0,
			setValue: (value) => { user.nutritions[type] = value; },
		};
	}

	const customNutrition = user.customNutritions.id(type);
	if (!customNutrition) return null;

	return {
		value: customNutrition.count || 0,
		setValue: (value) => { customNutrition.count = value; },
	};
}

router.get('/', async (req, res) => {
	try {
		const user = await User.findById(req.userId);
		if (!user) {
			return res.status(404).json({ message: 'Пользователь не найден' });
		}

		await checkAndResetNutrition(user);
		if (!user.nutritions) {
			user.nutritions = { water: 0, meal: 0, protein: 0, vitamin: 0 };
		}
		if (!user.nutritionGoals) {
			user.nutritionGoals = DEFAULT_NUTRITION_GOALS;
		}
		if (!user.customNutritions) {
			user.customNutritions = [];
		}

		res.json(nutritionResponse(user));
	} catch (err) {
		console.error('❌ Ошибка получения питания:', err);
		res.status(500).json({
			success: false,
			message: 'Ошибка сервера при получении данных питания',
		});
	}
});

router.post('/increment', async (req, res) => {
	try {
		const { type } = req.body;
		if (typeof type !== 'string' || !type) {
			return res.status(400).json({
				success: false,
				message: 'Тип питания обязателен',
			});
		}

		const user = await User.findById(req.userId);
		if (!user) {
			return res.status(404).json({
				success: false,
				message: 'Пользователь не найден',
			});
		}

		await checkAndResetNutrition(user);
		if (!user.nutritions) {
			user.nutritions = { water: 0, meal: 0, protein: 0, vitamin: 0 };
		}
		const counter = getNutritionCounter(user, type);
		if (!counter) {
			return res.status(400).json({
				success: false,
				message: 'Неверный тип питания',
			});
		}

		counter.setValue(counter.value + 1);
		await user.save();

		res.json(nutritionResponse(user));
	} catch (err) {
		console.error('❌ Ошибка увеличения питания:', err);
		res.status(500).json({
			success: false,
			message: 'Ошибка сервера при увеличении счетчика',
		});
	}
});

router.post('/decrement', async (req, res) => {
	try {
		const { type } = req.body;
		if (typeof type !== 'string' || !type) {
			return res.status(400).json({
				success: false,
				message: 'Тип питания обязателен',
			});
		}

		const user = await User.findById(req.userId);
		if (!user) {
			return res.status(404).json({
				success: false,
				message: 'Пользователь не найден',
			});
		}

		await checkAndResetNutrition(user);
		if (!user.nutritions) {
			user.nutritions = { water: 0, meal: 0, protein: 0, vitamin: 0 };
		}
		const counter = getNutritionCounter(user, type);
		if (!counter) {
			return res.status(400).json({
				success: false,
				message: 'Неверный тип питания',
			});
		}

		counter.setValue(Math.max(0, counter.value - 1));
		await user.save();

		res.json(nutritionResponse(user));
	} catch (err) {
		console.error('❌ Ошибка уменьшения питания:', err);
		res.status(500).json({
			success: false,
			message: 'Ошибка сервера при уменьшении счетчика',
		});
	}
});

router.put('/goals', async (req, res) => {
	try {
		const { goals, customGoals } = req.body;
		const validGoalKeys = goals && typeof goals === 'object' && !Array.isArray(goals)
			&& Object.keys(goals).length === NUTRITION_TYPES.length
			&& NUTRITION_TYPES.every((type) => Object.hasOwn(goals, type) && isValidNutritionGoal(goals[type]));
		const validCustomGoals = Array.isArray(customGoals)
			&& customGoals.every((item) => (
				item
				&& typeof item.id === 'string'
				&& isValidNutritionGoal(item.goal)
			))
			&& new Set(customGoals.map((item) => item.id)).size === customGoals.length;

		if (!validGoalKeys || !validCustomGoals) {
			return res.status(400).json({
				success: false,
				message: 'Invalid nutrition goals',
			});
		}

		const user = await User.findById(req.userId);
		if (!user) {
			return res.status(404).json({
				success: false,
				message: 'Пользователь не найден',
			});
		}
		if (!user.nutritionGoals) user.nutritionGoals = DEFAULT_NUTRITION_GOALS;

		if (customGoals.length !== user.customNutritions.length) {
			return res.status(400).json({
				success: false,
				message: 'Custom nutrition list changed. Reload and try again.',
			});
		}

		for (const item of customGoals) {
			const customNutrition = user.customNutritions.id(item.id);
			if (!customNutrition) {
				return res.status(400).json({
					success: false,
					message: 'Invalid custom nutrition item',
				});
			}
		}

		NUTRITION_TYPES.forEach((type) => {
			user.nutritionGoals[type] = goals[type];
		});
		customGoals.forEach((item) => {
			user.customNutritions.id(item.id).goal = item.goal;
		});
		await user.save();

		res.json(nutritionResponse(user));
	} catch (err) {
		console.error('❌ Ошибка обновления целей питания:', err);
		res.status(500).json({
			success: false,
			message: 'Ошибка сервера при обновлении целей питания',
		});
	}
});

router.post('/custom', async (req, res) => {
	try {
		const name = normalizeCustomNutritionName(req.body?.name);
		if (!name) {
			return res.status(400).json({
				success: false,
				message: 'Nutrition name must be between 1 and 30 characters',
			});
		}
		const icon = req.body?.icon || 'activity';
		if (!isValidNutritionIcon(icon)) {
			return res.status(400).json({
				success: false,
				message: 'Invalid nutrition icon',
			});
		}

		const user = await User.findById(req.userId);
		if (!user) {
			return res.status(404).json({
				success: false,
				message: 'Пользователь не найден',
			});
		}
		await checkAndResetNutrition(user);
		const normalizedName = name.toLocaleLowerCase();
		const activeFixedNames = Object.entries(fixedNutritionNames)
			.filter(([type]) => !user.hiddenNutritionTypes?.includes(type))
			.map(([, fixedName]) => fixedName);
		const isDuplicate = [
			...activeFixedNames,
			...user.customNutritions.map((item) => item.name),
		].some((existingName) => existingName.toLocaleLowerCase() === normalizedName);
		if (isDuplicate) {
			return res.status(409).json({
				success: false,
				message: 'A nutrition with this name already exists',
			});
		}

		user.customNutritions.push({ name, icon, goal: 1, count: 0 });
		await user.save();
		const created = user.customNutritions[user.customNutritions.length - 1];

		res.status(201).json({
			success: true,
			customNutrition: {
				_id: created._id.toString(),
				name: created.name,
				icon: created.icon,
				goal: created.goal,
				count: created.count,
			},
		});
	} catch (err) {
		console.error('❌ Ошибка добавления питания:', err);
		res.status(500).json({
			success: false,
			message: 'Ошибка сервера при добавлении питания',
		});
	}
});

router.delete('/:type', async (req, res) => {
	try {
		const { type } = req.params;
		if (!NUTRITION_TYPES.includes(type)) {
			return res.status(404).json({
				success: false,
				message: 'Nutrition item not found',
			});
		}

		const user = await User.findById(req.userId);
		if (!user) {
			return res.status(404).json({
				success: false,
				message: 'Пользователь не найден',
			});
		}

		if (!user.hiddenNutritionTypes) user.hiddenNutritionTypes = [];
		if (!user.nutritions) {
			user.nutritions = { water: 0, meal: 0, protein: 0, vitamin: 0 };
		}
		if (!user.nutritionGoals) user.nutritionGoals = DEFAULT_NUTRITION_GOALS;
		if (!user.hiddenNutritionTypes.includes(type)) {
			user.hiddenNutritionTypes.push(type);
		}
		user.nutritions[type] = 0;
		user.nutritionGoals[type] = 0;
		await user.save();

		res.json(nutritionResponse(user));
	} catch (err) {
		console.error('❌ Ошибка удаления питания:', err);
		res.status(500).json({
			success: false,
			message: 'Ошибка сервера при удалении питания',
		});
	}
});

router.delete('/custom/:id', async (req, res) => {
	try {
		const user = await User.findById(req.userId);
		if (!user) {
			return res.status(404).json({
				success: false,
				message: 'Пользователь не найден',
			});
		}

		const customNutrition = user.customNutritions.id(req.params.id);
		if (!customNutrition) {
			return res.status(404).json({
				success: false,
				message: 'Nutrition item not found',
			});
		}

		user.customNutritions.pull(customNutrition._id);
		await user.save();

		res.json(nutritionResponse(user));
	} catch (err) {
		console.error('❌ Ошибка удаления питания:', err);
		res.status(500).json({
			success: false,
			message: 'Ошибка сервера при удалении питания',
		});
	}
});

export default router;
