const SAVE_KEY = "MI_SAVE";
const SAVE_VERSION = 1;

function defaultSave() {
	return {
		version: SAVE_VERSION,
		completedLevels: [],
		currentLevel: "TestingLevel"
	};
}

export function loadGame() {
	try {
		const raw = localStorage.getItem(SAVE_KEY);
		if (!raw) return defaultSave();

		const data = JSON.parse(raw);
		if (data.version !== SAVE_VERSION) return defaultSave();

		return { ...defaultSave(), ...data };
	} catch (e) {
		console.warn("Could not load save:", e);
		return defaultSave();
	}
}

export function saveGame(data) {
	try {
		localStorage.setItem(SAVE_KEY, JSON.stringify(data));
		return true;
	} catch (e) {
		console.warn("Could not save:", e);
		return false;
	}
}

export function completeLevel(levelKey, nextLevel) {
	const data = loadGame();
	if (!data.completedLevels.includes(levelKey)) {
		data.completedLevels.push(levelKey);
	}
	data.currentLevel = nextLevel;
	return saveGame(data);
}

export function hasSave() {
	try {
		return localStorage.getItem(SAVE_KEY) !== null;
	} catch (e) {
		return false;
	}
}

export function resetSave() {
	try {
		localStorage.removeItem(SAVE_KEY);
	} catch (e) {
		console.warn("Could not reset save:", e);
	}
}