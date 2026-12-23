// The text a map card shows for its due date.

import { isDate } from '../backlog/cardValues.ts';

function localDay(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${date.getFullYear()}-${month}-${day}`;
}

export function dueText(dueDate: string, today = localDay(new Date())): string {
	if (!isDate(dueDate)) return `Due ${dueDate}`;
	const isThisYear = dueDate.slice(0, 4) === today.slice(0, 4);
	const day = new Date(`${dueDate}T00:00:00Z`).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: isThisYear ? undefined : 'numeric',
		timeZone: 'UTC'
	});
	return `${dueDate < today ? 'Past due' : 'Due'} ${day}`;
}
