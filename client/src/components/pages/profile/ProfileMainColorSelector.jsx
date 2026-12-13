import React, { useContext } from 'react';
import { FaRedoAlt } from 'react-icons/fa';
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

const colorSchemes = [
	{
		name: 'Default',
		colors: {
			mainColor: '#92e33c',
			blueLight: '#00c8ff',
			orange: '#ffcc00',
			backgroundColor: '#11171e',
		},
	},
	{
		name: 'Ocean',
		colors: {
			mainColor: '#49e5b3',
			blueLight: '#54b9ff',
			orange: '#ffd166',
			backgroundColor: '#0e1b25',
		},
	},
	{
		name: 'Forest',
		colors: {
			mainColor: '#a3e635',
			blueLight: '#5eead4',
			orange: '#fbbf24',
			backgroundColor: '#101c17',
		},
	},
	{
		name: 'Sunset',
		colors: {
			mainColor: '#ff7b54',
			blueLight: '#ffc857',
			orange: '#ff5f8f',
			backgroundColor: '#24151c',
		},
	},
	{
		name: 'Lavender',
		colors: {
			mainColor: '#c4a1ff',
			blueLight: '#7bdff2',
			orange: '#ff99c8',
			backgroundColor: '#191629',
		},
	},
	{
		name: 'Graphite',
		colors: {
			mainColor: '#f4f4f5',
			blueLight: '#adb5bd',
			orange: '#e9c46a',
			backgroundColor: '#17191c',
		},
	},
];

const colorOptions = [
	{ key: 'mainColor', label: 'Main color', presets: accentPresets },
	{ key: 'blueLight', label: 'Second color', presets: accentPresets },
	{ key: 'orange', label: 'Third color', presets: accentPresets },
	{ key: 'backgroundColor', label: 'Background color', presets: backgroundPresets },
];

export default function ProfileMainColorSelector() {
	const {
		mainColor,
		blueLight,
		orange,
		backgroundColor,
		updateAppColor,
		applyAppColorScheme,
		restoreAppColors,
	} = useContext(GlobalContext);
	const selectedColors = { mainColor, blueLight, orange, backgroundColor };
	const isSchemeSelected = (scheme) =>
		Object.entries(scheme.colors).every(([key, value]) => selectedColors[key].toLowerCase() === value);

	return (
		<>
			<section className="profile-color-schemes" aria-labelledby="profile-color-schemes-title">
				<div className="profile-color-schemes-heading">
					<h3 id="profile-color-schemes-title">Ready color combinations</h3>
					<p>Apply a background and all three colors together</p>
				</div>
				<div className="profile-scheme-grid">
					{colorSchemes.map((scheme) => (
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
								}}
								aria-hidden="true"
							>
								<span />
								<span />
								<span />
							</span>
							<span className="profile-scheme-name">{scheme.name}</span>
						</button>
					))}
				</div>
			</section>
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
									className={`profile-color-preset${selectedColors[key].toLowerCase() === value ? ' is-selected' : ''}`}
									key={value}
									type="button"
									style={{ '--preset-color': value }}
									onClick={() => updateAppColor(key, value)}
									aria-label={`${name} ${label.toLowerCase()}`}
									aria-pressed={selectedColors[key].toLowerCase() === value}
									title={name}
								/>
							))}
						</div>
					</div>
				))}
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
