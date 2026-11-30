export function defineResultSetPreset(getSpecs, summary) {
	return {
		get specs() {
			return getSpecs();
		},
		summary
	};
}
