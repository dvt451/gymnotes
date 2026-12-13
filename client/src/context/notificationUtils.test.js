import assert from 'node:assert/strict';
import test from 'node:test';
import { markKnownNotificationsRead } from './notificationUtils.js';

test('marking notifications read preserves new notifications arriving during the request', () => {
	const notifications = [
		{ id: 'existing', read: false },
		{ id: 'new', read: false },
		{ id: 'already-read', read: true },
	];
	const result = markKnownNotificationsRead(notifications, new Set(['existing']));
	assert.equal(result[0].read, true);
	assert.equal(result[1].read, false);
	assert.equal(result[2].read, true);
	assert.equal(notifications[0].read, false);
});
