function linesOnlyIn(text: string, other: string): string[] {
	const unmatched = other.split('\n');
	return text.split('\n').filter((line) => {
		const match = unmatched.indexOf(line);
		if (match === -1) return line.trim() !== '';
		unmatched.splice(match, 1);
		return false;
	});
}

export function changedLines(before: string, after: string): string {
	const removed = linesOnlyIn(before, after).map((line) => `  - ${line}`);
	const added = linesOnlyIn(after, before).map((line) => `  + ${line}`);
	return [...removed, ...added].join('\n') || '  (the same lines, in another order or spacing)';
}
