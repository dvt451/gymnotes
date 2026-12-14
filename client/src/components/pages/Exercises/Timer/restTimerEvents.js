const REST_TIMER_START_EVENT = 'liftlog:rest-timer-start';

// Restarts the rest countdown from anywhere in the app (e.g. when a set is completed).
export const startRestTimer = () => {
	window.dispatchEvent(new Event(REST_TIMER_START_EVENT));
};

export const subscribeToRestTimerStart = (listener) => {
	window.addEventListener(REST_TIMER_START_EVENT, listener);
	return () => window.removeEventListener(REST_TIMER_START_EVENT, listener);
};
