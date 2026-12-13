import test from 'node:test';
import assert from 'node:assert/strict';
import {
	DEFAULT_APP_UI_COLORS,
	isValidAppUiColors,
	mergeAppUiColors,
} from '../src/utils/appUiColors.js';

const legacyColors = {
	mainColor: '#92E33C',
	blueLight: '#00C8FF',
	orange: '#FFCC00',
	backgroundColor: '#11171e',
	labelColor: '#171c23',
	exerciseItemColor: '#0e1319',
};

test('accepts legacy six-color profile payloads', () => {
	assert.equal(isValidAppUiColors(legacyColors), true);
});

test('rejects unknown keys and invalid colors', () => {
	assert.equal(isValidAppUiColors({ ...legacyColors, unexpected: '#ffffff' }), false);
	assert.equal(isValidAppUiColors({ ...legacyColors, textColor: 'white' }), false);
});

test('merges legacy updates without replacing existing extended colors', () => {
	const existing = { ...DEFAULT_APP_UI_COLORS, cardColor: '#abcdef' };
	const merged = mergeAppUiColors(existing, { ...legacyColors, mainColor: '#112233' });

	assert.equal(merged.mainColor, '#112233');
	assert.equal(merged.cardColor, '#abcdef');
	assert.deepEqual(Object.keys(merged), Object.keys(DEFAULT_APP_UI_COLORS));
});

test('fills missing roles with light defaults for a legacy light palette', () => {
	const merged = mergeAppUiColors({
		...legacyColors,
		backgroundColor: '#f2f5f9',
		labelColor: '#ffffff',
		exerciseItemColor: '#ffffff',
	});

	assert.equal(merged.cardColor, '#ffffff');
	assert.equal(merged.controlColor, '#f1f5f9');
	assert.equal(merged.textColor, '#172033');
});
