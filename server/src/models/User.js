import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { NUTRITION_ICON_KEYS } from '../utils/nutrition.js';

const nutritionSchema = new mongoose.Schema(
	{
		water: { type: Number, default: 0 },
		meal: { type: Number, default: 0 },
		protein: { type: Number, default: 0 },
		vitamin: { type: Number, default: 0 },
		lastUpdated: { type: Date, default: Date.now },
	},
	{ _id: false }
);

const nutritionGoalSchema = new mongoose.Schema(
	{
		water: { type: Number, default: 8, min: 0, max: 999 },
		meal: { type: Number, default: 4, min: 0, max: 999 },
		protein: { type: Number, default: 2, min: 0, max: 999 },
		vitamin: { type: Number, default: 2, min: 0, max: 999 },
	},
	{ _id: false }
);

const customNutritionSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true, maxlength: 30 },
		icon: { type: String, default: 'activity', enum: NUTRITION_ICON_KEYS },
		goal: { type: Number, default: 1, min: 0, max: 999 },
		count: { type: Number, default: 0, min: 0 },
	},
	{ timestamps: true }
);

const appUiColorsSchema = new mongoose.Schema(
	{
		mainColor: { type: String, match: /^#[\da-f]{6}$/i },
		blueLight: { type: String, match: /^#[\da-f]{6}$/i },
		orange: { type: String, match: /^#[\da-f]{6}$/i },
		backgroundColor: { type: String, match: /^#[\da-f]{6}$/i },
		labelColor: { type: String, match: /^#[\da-f]{6}$/i },
		exerciseItemColor: { type: String, match: /^#[\da-f]{6}$/i },
		cardColor: { type: String, match: /^#[\da-f]{6}$/i },
		raisedColor: { type: String, match: /^#[\da-f]{6}$/i },
		controlColor: { type: String, match: /^#[\da-f]{6}$/i },
		borderColor: { type: String, match: /^#[\da-f]{6}$/i },
		textColor: { type: String, match: /^#[\da-f]{6}$/i },
		mutedTextColor: { type: String, match: /^#[\da-f]{6}$/i },
		navigationColor: { type: String, match: /^#[\da-f]{6}$/i },
		navigationTextColor: { type: String, match: /^#[\da-f]{6}$/i },
	},
	{ _id: false }
);

const userSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: [true, 'Имя обязательно'],
			trim: true,
		},
		weight: {
			type: Number,
			default: null,
			min: [0, 'Вес не может быть отрицательным'],
		},
		email: {
			type: String,
			required: [true, 'Email обязателен'],
			unique: true,
			lowercase: true,
			trim: true,
			match: [/^\S+@\S+\.\S+$/, 'Некорректный email'],
		},
		role: {
			type: String,
			default: 'user',
			trim: true,
			lowercase: true,
			index: true,
		},
		accountStatus: {
			type: String,
			enum: ['active', 'suspended'],
			default: 'active',
			index: true,
		},
		suspendedAt: {
			type: Date,
			default: null,
		},
		suspensionReason: {
			type: String,
			default: '',
			trim: true,
			maxlength: [300, 'Причина блокировки не может быть длиннее 300 символов'],
		},
		isDeleted: {
			type: Boolean,
			default: false,
			index: true,
		},
		deletedAt: {
			type: Date,
			default: null,
		},
		deletionReason: {
			type: String,
			default: '',
			trim: true,
			maxlength: [300, 'Причина удаления не может быть длиннее 300 символов'],
		},
		password: {
			type: String,
			minlength: [6, 'Пароль должен быть минимум 6 символов'],
			select: false,
		},
		passwordResetToken: {
			type: String,
			default: null,
			select: false,
		},
		passwordResetExpiresAt: {
			type: Date,
			default: null,
			select: false,
			index: true,
		},
		googleId: {
			type: String,
			unique: true,
			sparse: true,
			index: true,
		},
		avatar: {
			type: String,
			default: '',
			trim: true,
		},
		nutritions: {
			type: nutritionSchema,
			default: () => ({ water: 0, meal: 0, protein: 0, vitamin: 0 }),
		},
		nutritionGoals: {
			type: nutritionGoalSchema,
			default: () => ({ water: 8, meal: 4, protein: 2, vitamin: 2 }),
		},
		customNutritions: {
			type: [customNutritionSchema],
			default: [],
		},
		hiddenNutritionTypes: {
			type: [{ type: String, enum: ['water', 'meal', 'protein', 'vitamin'] }],
			default: [],
		},
		appUiColors: {
			type: appUiColorsSchema,
			default: undefined,
		},
		lastNutritionReset: {
			type: Date,
			default: null,
		},
		showScheduleSection: {
			type: Boolean,
			default: true,
		},
		showNutritionSection: {
			type: Boolean,
			default: true,
		},
		permissionOverrides: {
			type: mongoose.Schema.Types.Mixed,
			default: {},
		},
	},
	{ timestamps: true }
);

userSchema.pre('save', async function (next) {
	if (!this.password) return next();
	if (!this.isModified('password')) return next();
	const salt = await bcrypt.genSalt(10);
	this.password = await bcrypt.hash(this.password, salt);
	next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
	if (!this.password || !candidatePassword) return false;
	return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);
