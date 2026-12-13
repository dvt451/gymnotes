export const APP_UI_COLOR_KEYS = [
	'mainColor',
	'blueLight',
	'orange',
	'backgroundColor',
	'labelColor',
	'exerciseItemColor',
	'cardColor',
	'raisedColor',
	'controlColor',
	'borderColor',
	'textColor',
	'mutedTextColor',
	'navigationColor',
	'navigationTextColor',
];

const LEGACY_APP_UI_COLOR_KEYS = APP_UI_COLOR_KEYS.slice(0, 6);

export const DEFAULT_APP_UI_COLORS = {
	mainColor: '#92E33C',
	blueLight: '#00C8FF',
	orange: '#FFCC00',
	backgroundColor: '#11171e',
	labelColor: '#171c23',
	exerciseItemColor: '#0e1319',
	cardColor: '#11161d',
	raisedColor: '#1a2028',
	controlColor: '#202630',
	borderColor: '#252b34',
	textColor: '#f8fafc',
	mutedTextColor: '#aeb8c7',
	navigationColor: '#11161d',
	navigationTextColor: '#f8fafc',
};

const LIGHT_APP_UI_COLOR_DEFAULTS = {
	cardColor: '#ffffff',
	raisedColor: '#f8fafc',
	controlColor: '#f1f5f9',
	borderColor: '#dce4ef',
	textColor: '#172033',
	mutedTextColor: '#68778b',
	navigationColor: '#ffffff',
	navigationTextColor: '#172033',
};

const isHexColor = (value) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);
const getRelativeLuminance = (hexColor) => {
	const channels = hexColor.match(/\w{2}/g).map((channel) => parseInt(channel, 16) / 255);
	return channels
		.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
		.reduce((total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index], 0);
};

export const isValidAppUiColors = (colors) => (
	colors !== null
	&& typeof colors === 'object'
	&& !Array.isArray(colors)
	&& LEGACY_APP_UI_COLOR_KEYS.every((key) => (
		Object.prototype.hasOwnProperty.call(colors, key)
		&& isHexColor(colors[key])
	))
	&& Object.keys(colors).every((key) => (
		APP_UI_COLOR_KEYS.includes(key)
		&& isHexColor(colors[key])
	))
);

export const mergeAppUiColors = (...colorSets) => {
	const incomingColors = Object.assign({}, ...colorSets);
	const defaults = isHexColor(incomingColors.backgroundColor)
		&& getRelativeLuminance(incomingColors.backgroundColor) > 0.6
		? { ...DEFAULT_APP_UI_COLORS, ...LIGHT_APP_UI_COLOR_DEFAULTS }
		: DEFAULT_APP_UI_COLORS;
	const colors = Object.assign({}, defaults, ...colorSets);
	return Object.fromEntries(APP_UI_COLOR_KEYS.map((key) => [key, colors[key]]));
};
