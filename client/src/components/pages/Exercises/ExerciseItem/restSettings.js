import { useState } from 'react';

export const formatRest = (seconds) => {
	if (!(seconds > 0)) return 'OFF';
	if (seconds < 60) return `${seconds}s`;
	const rest = seconds % 60;
	return `${Math.floor(seconds / 60)}min${rest ? ` ${rest}s` : ''}`;
};

const storageKey = (exerciseKey) => `liftlog.restSeconds.${exerciseKey}`;

// Rest duration is remembered per exercise (0 = off), like in Hevy.
export const useRestSeconds = (exerciseKey) => {
	const [seconds, setSeconds] = useState(() => {
		try {
			const stored = Number(localStorage.getItem(storageKey(exerciseKey)));
			return Number.isFinite(stored) && stored > 0 ? stored : 0;
		} catch {
			return 0;
		}
	});

	const update = (value) => {
		setSeconds(value);
		try {
			localStorage.setItem(storageKey(exerciseKey), String(value));
		} catch {
			// Storage can be unavailable; the choice then lasts for the session only.
		}
	};

	return [seconds, update];
};
