import React, { useContext, useState } from 'react';
import { FaRedoAlt } from 'react-icons/fa';
import { FiChevronDown, FiSliders } from 'react-icons/fi';
import { GlobalContext } from '../../../context/GlobalContext';

const accentPresets = [
	{ name: 'Lime', value: '#92e33c' },
	{ name: 'Cyan', value: '#00c8ff' },
	{ name: 'Gold', value: '#ffcc00' },
	{ name: 'Orange', value: '#ff7a00' },
	{ name: 'Pink', value: '#ff5c8a' },
	{ name: 'Purple', value: '#a78bfa' },
	{ name: 'Red', value: '#ff6262' },
	{ name: 'White', value: '#f4f4f5' },
];

const backgroundPresets = [
	{ name: 'Midnight', value: '#11171e' },
	{ name: 'Slate', value: '#17212b' },
	{ name: 'Navy', value: '#111b35' },
	{ name: 'Forest', value: '#12231c' },
	{ name: 'Plum', value: '#21172b' },
	{ name: 'Charcoal', value: '#25282d' },
];

const labelPresets = [
	{ name: 'Midnight', value: '#0e1319' },
	{ name: 'Slate', value: '#171c23' },
	{ name: 'Blue gray', value: '#243447' },
	{ name: 'Plum', value: '#29233a' },
	{ name: 'Light gray', value: '#e2e8f0' },
	{ name: 'Soft white', value: '#f8fafc' },
];

const colorSchemes = [
	{
		name: 'Default',
		mode: 'default',
		colors: {
			mainColor: '#92e33c',
			blueLight: '#00c8ff',
			orange: '#ffcc00',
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
		},
	},
	{
		name: 'Ocean',
		mode: 'dark',
		colors: {
			mainColor: '#49e5b3',
			blueLight: '#54b9ff',
			orange: '#ffd166',
			backgroundColor: '#0e1b25',
			labelColor: '#142a37',
			exerciseItemColor: '#102531',
			cardColor: '#10212c',
			raisedColor: '#142a37',
			controlColor: '#1b3441',
			borderColor: '#294655',
			textColor: '#e9f4f8',
			mutedTextColor: '#9db7c2',
			navigationColor: '#0b1821',
			navigationTextColor: '#e9f4f8',
		},
	},
	{
		name: 'Vice Sunset',
		mode: 'dark',
		colors: {
			mainColor: '#ff70b8',
			blueLight: '#5edff6',
			orange: '#ffae67',
			backgroundColor: '#171020',
			labelColor: '#301e39',
			exerciseItemColor: '#281a31',
			cardColor: '#24172d',
			raisedColor: '#301e39',
			controlColor: '#3b2845',
			borderColor: '#5b3e64',
			textColor: '#fff2f8',
			mutedTextColor: '#d1bbd3',
			navigationColor: '#201329',
			navigationTextColor: '#fff2f8',
		},
	},
	{
		name: 'Graphite',
		mode: 'dark',
		colors: {
			mainColor: '#f4f4f5',
			blueLight: '#adb5bd',
			orange: '#e9c46a',
			backgroundColor: '#17191c',
			labelColor: '#24272c',
			exerciseItemColor: '#202226',
			cardColor: '#1c1e22',
			raisedColor: '#24272c',
			controlColor: '#2d3035',
			borderColor: '#40444a',
			textColor: '#f4f4f5',
			mutedTextColor: '#b6bcc3',
			navigationColor: '#131517',
			navigationTextColor: '#f4f4f5',
		},
	},
	{
		name: 'Light',
		mode: 'light',
		colors: {
			mainColor: '#80cc12',
			blueLight: '#159ce4',
			orange: '#f28c28',
			backgroundColor: '#f2f5f9',
			labelColor: '#ffffff',
			exerciseItemColor: '#ffffff',
			cardColor: '#ffffff',
			raisedColor: '#f8fafc',
			controlColor: '#f1f5f9',
			borderColor: '#dce4ef',
			textColor: '#172033',
			mutedTextColor: '#68778b',
			navigationColor: '#ffffff',
			navigationTextColor: '#172033',
		},
	},
	{
		name: 'Ocean Mist',
		mode: 'light',
		colors: {
			mainColor: '#1677b8',
			blueLight: '#168aad',
			orange: '#d97706',
			backgroundColor: '#eef6fb',
			labelColor: '#f8fcff',
			exerciseItemColor: '#f7fbfd',
			cardColor: '#ffffff',
			raisedColor: '#f3f9fd',
			controlColor: '#e8f2f8',
			borderColor: '#cbdde8',
			textColor: '#18303f',
			mutedTextColor: '#5d7788',
			navigationColor: '#e3f0f7',
			navigationTextColor: '#18303f',
		},
	},
	{
		name: 'Sage',
		mode: 'light',
		colors: {
			mainColor: '#507d2d',
			blueLight: '#387e94',
			orange: '#bb672a',
			backgroundColor: '#f2f6ef',
			labelColor: '#ffffff',
			exerciseItemColor: '#f9fcf6',
			cardColor: '#ffffff',
			raisedColor: '#f5f8f2',
			controlColor: '#ebf1e7',
			borderColor: '#d4dfcb',
			textColor: '#273729',
			mutedTextColor: '#6e7c6d',
			navigationColor: '#e9f0e5',
			navigationTextColor: '#273729',
		},
	},
];

const colorSchemeGroups = [
	{ title: 'Default', mode: 'default' },
	{ title: 'Dark mode', mode: 'dark' },
	{ title: 'Light mode', mode: 'light' },
].map((group) => ({
	...group,
	schemes: colorSchemes.filter((scheme) => scheme.mode === group.mode),
}));

const colorOptions = [
	{ key: 'mainColor', label: 'Primary accent', presets: accentPresets },
	{ key: 'blueLight', label: 'Secondary accent', presets: accentPresets },
	{ key: 'orange', label: 'Highlight accent', presets: accentPresets },
	{ key: 'backgroundColor', label: 'App background', presets: backgroundPresets },
	{ key: 'labelColor', label: 'Label background', presets: labelPresets },
	{ key: 'exerciseItemColor', label: 'Exercise card background', presets: labelPresets },
	...[
		['cardColor', 'Card background'],
		['raisedColor', 'Elevated surface background'],
		['controlColor', 'Input & control background'],
		['borderColor', 'Borders & dividers'],
		['textColor', 'Primary text'],
		['mutedTextColor', 'Secondary text'],
		['navigationColor', 'Navigation background'],
		['navigationTextColor', 'Navigation text'],
	].map(([key, label]) => ({
		key,
		label,
		presets: colorSchemes.map(({ name, colors }) => ({ name, value: colors[key] })),
	})),
];

export default function ProfileMainColorSelector() {
	const [showColorSettings, setShowColorSettings] = useState(false);
	const {
		mainColor,
		blueLight,
		orange,
		backgroundColor,
		labelColor,
		exerciseItemColor,
		cardColor,
		raisedColor,
		controlColor,
		borderColor,
		textColor,
		mutedTextColor,
		navigationColor,
		navigationTextColor,
		updateAppColor,
		applyAppColorScheme,
		restoreAppColors,
	} = useContext(GlobalContext);
	const selectedColors = {
		mainColor,
		blueLight,
		orange,
		backgroundColor,
		labelColor,
		exerciseItemColor,
		cardColor,
		raisedColor,
		controlColor,
		borderColor,
		textColor,
		mutedTextColor,
		navigationColor,
		navigationTextColor,
	};
	const isSchemeSelected = (scheme) =>
		Object.entries(scheme.colors).every(([key, value]) => selectedColors[key]?.toLowerCase() === value);

	return (
		<>
			<section className="profile-color-schemes" aria-labelledby="profile-color-schemes-title">
				<div className="profile-color-schemes-heading">
					<h3 id="profile-color-schemes-title">Color packs</h3>
					<p>Choose a preset or customize individual colors.</p>
				</div>
				<div className="profile-scheme-groups">
					{colorSchemeGroups.map((group) => (
						<section
							className="profile-scheme-group"
							key={group.mode}
							data-mode={group.mode}
							aria-label={`${group.title} color packs`}
						>
							<h4 className="profile-scheme-group-title">
								{group.title} ({group.schemes.length})
							</h4>
							<div className="profile-scheme-grid">
								{group.schemes.map((scheme) => (
									<button
										className={`profile-scheme-option${isSchemeSelected(scheme) ? ' is-selected' : ''}`}
										key={scheme.name}
										type="button"
										onClick={() => applyAppColorScheme(scheme.colors)}
										aria-pressed={isSchemeSelected(scheme)}
									>
										<span
											className="profile-scheme-preview"
											style={{
												'--scheme-background': scheme.colors.backgroundColor,
												'--scheme-main': scheme.colors.mainColor,
												'--scheme-second': scheme.colors.blueLight,
												'--scheme-third': scheme.colors.orange,
												'--scheme-label': scheme.colors.labelColor,
												'--scheme-exercise-item': scheme.colors.exerciseItemColor,
												'--scheme-card': scheme.colors.cardColor,
												'--scheme-raised': scheme.colors.raisedColor,
												'--scheme-control': scheme.colors.controlColor,
												'--scheme-border': scheme.colors.borderColor,
												'--scheme-text': scheme.colors.textColor,
												'--scheme-navigation': scheme.colors.navigationColor,
											}}
											aria-hidden="true"
										>
											<span />
											<span />
											<span />
											<span />
											<span />
											<span />
											<span />
											<span />
											<span />
											<span />
											<span />
										</span>
										<span className="profile-scheme-name">{scheme.name}</span>
									</button>
								))}
							</div>
						</section>
					))}
				</div>
			</section>
			<button
				type="button"
				className="profile-color-settings-toggle"
				aria-expanded={showColorSettings}
				aria-controls="profile-individual-colors"
				onClick={() => setShowColorSettings((current) => !current)}
			>
				<FiSliders aria-hidden="true" />
				<span>More color settings</span>
				<FiChevronDown className="profile-color-settings-chevron" aria-hidden="true" />
			</button>
			<div id="profile-individual-colors" hidden={!showColorSettings}>
				<div className="profile-color-settings-heading">
					<h3>Individual colors</h3>
					<p>Choose a preset or pick a custom color for each element.</p>
				</div>
				<div className="profile-color-grid">
					{colorOptions.map(({ key, label, presets }) => (
						<div className="profile-color-option" key={key}>
							<div className="profile-color-option-header">
								<span className="profile-color-label">{label}</span>
								<input
									className="profile-color-input"
									type="color"
									value={selectedColors[key]}
									onChange={(event) => updateAppColor(key, event.target.value)}
									aria-label={`Choose a custom ${label.toLowerCase()}`}
									title={`Choose a custom ${label.toLowerCase()}`}
								/>
							</div>
							<div className="profile-color-palette" role="group" aria-label={`${label} presets`}>
								{presets.map(({ name, value }) => (
									<button
										className={`profile-color-preset${selectedColors[key]?.toLowerCase() === value ? ' is-selected' : ''}`}
										key={`${name}-${value}`}
										type="button"
										style={{ '--preset-color': value }}
										onClick={() => updateAppColor(key, value)}
										aria-label={`${name} ${label.toLowerCase()}`}
										aria-pressed={selectedColors[key]?.toLowerCase() === value}
										title={name}
									/>
								))}
							</div>
						</div>
					))}
				</div>
			</div>
			<button
				type="button"
				className="profile-restore-button"
				onClick={restoreAppColors}
				style={{ '--profile-accent': mainColor }}
			>
				<FaRedoAlt aria-hidden="true" />
				<span>Restore defaults</span>
			</button>
		</>
	);
}
