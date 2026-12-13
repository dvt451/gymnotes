import assert from 'node:assert/strict';
import test from 'node:test';
import express from 'express';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Goal from '../src/models/Goal.js';
import ExerciseEntry from '../src/models/ExerciseEntry.js';
import { generateToken } from '../src/utils/jwt.js';
import goalRoutes from '../src/routes/goals.js';
import { authMiddleware } from '../src/middleware/auth.js';
import { updateProfile } from '../src/controllers/authController.js';

test('body weight goals use profile weight, enforce one goal, and allow target updates', async (t) => {
	const oldSecret = process.env.JWT_SECRET;
	process.env.JWT_SECRET = 'test-secret';
	t.after(() => {
		if (oldSecret === undefined) delete process.env.JWT_SECRET;
		else process.env.JWT_SECRET = oldSecret;
	});

	const user = { _id: new mongoose.Types.ObjectId(), weight: 80, save: async () => {} };
	const goals = [];
	t.mock.method(User, 'findById', () => {
		const query = { select: () => query, lean: async () => ({ ...user }), then: (resolve) => resolve(user) };
		return query;
	});
	t.mock.method(ExerciseEntry, 'find', () => {
		const query = { populate: () => query, lean: async () => [] };
		return query;
	});
	t.mock.method(Goal, 'init', async () => {});
	t.mock.method(Goal, 'exists', async (query) => goals.some((goal) => goal.goalType === query.goalType));
	t.mock.method(Goal, 'find', () => ({ sort: () => ({ lean: async () => goals.map((goal) => goal.toObject()) }) }));
	t.mock.method(Goal, 'findOne', async (query) => goals.find((goal) => String(goal._id) === String(query._id)));
	t.mock.method(Goal, 'create', async (value) => {
		const goal = {
			...value,
			_id: new mongoose.Types.ObjectId(),
			save: async () => {},
			toObject() {
				const { save, toObject, ...data } = this;
				return data;
			},
		};
		goals.push(goal);
		return goal;
	});

	const app = express();
	app.use(express.json());
	app.use('/goals', goalRoutes);
	app.post('/profile', authMiddleware, updateProfile);
	const server = await new Promise((resolve) => {
		const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
	});
	t.after(() => new Promise((resolve) => server.close(resolve)));
	const url = `http://127.0.0.1:${server.address().port}/goals`;
	const headers = { Authorization: `Bearer ${generateToken(user._id.toString())}`, 'Content-Type': 'application/json' };
	const request = async (method, path = '', body) => {
		const response = await fetch(url + path, { method, headers, ...(body ? { body: JSON.stringify(body) } : {}) });
		return { status: response.status, data: await response.json() };
	};

	const created = await request('POST', '', { goalType: 'weight', targetValue: 70 });
	assert.equal(created.status, 201);
	assert.equal(created.data.goal.currentValue, 80);
	assert.equal(created.data.goal.startingValue, 80);
	assert.equal((await request('POST', '', { goalType: 'weight', targetValue: 75 })).status, 409);
	assert.equal((await request('POST', '', { goalType: 'body', bodyPart: 'Waist', measurementUnit: 'kg', targetValue: 80 })).status, 400);
	assert.equal((await request('POST', '', { goalType: 'body', bodyPart: 'Waist', measurementUnit: 'cm', targetValue: 80 })).status, 201);
	const profile = await fetch(`http://127.0.0.1:${server.address().port}/profile`, {
		method: 'POST', headers, body: JSON.stringify({ weight: 75 }),
	});
	assert.equal(profile.status, 200);
	assert.equal((await profile.json()).user.weight, 75);
	const listed = await request('GET');
	const listedWeight = listed.data.goals.find((goal) => goal.goalType === 'weight');
	assert.equal(listedWeight.currentValue, 75);
	assert.equal(listedWeight.progress.progressPercent, 50);
	const updated = await request('PATCH', `/${created.data.goal._id}`, { targetValue: 65 });
	assert.equal(updated.status, 200);
	assert.equal(updated.data.goal.startingValue, 75);
	assert.equal(updated.data.goal.targetValue, 65);
});
