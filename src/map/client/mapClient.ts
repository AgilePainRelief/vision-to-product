// Browser half of the story map server: drag to move a card, reload on change.

interface Move {
	card: string;
	slice: string;
	activity: string;
	step: string | null;
	before: string | null;
}

let dragged: HTMLElement | null = null;
let dropped = false;

new EventSource('/events').addEventListener('message', () => location.reload());

function storyBelow(cell: Element, pointerY: number): Element | null {
	const stories = [...cell.querySelectorAll('.story:not(.dragging)')];
	const below = stories.find((story) => {
		const box = story.getBoundingClientRect();
		return pointerY < box.top + box.height / 2;
	});
	return below ?? null;
}

document.addEventListener('dragstart', (event) => {
	if (!(event.target instanceof Element)) return;
	dragged = event.target.closest<HTMLElement>('.story');
	if (!dragged || !event.dataTransfer) return;
	dropped = false;
	event.dataTransfer.effectAllowed = 'move';
	event.dataTransfer.setData('text/plain', dragged.dataset.card ?? '');
	dragged.classList.add('dragging');
});

document.addEventListener('dragover', (event) => {
	if (!dragged || !(event.target instanceof Element)) return;
	const cell = event.target.closest('.cell');
	if (!cell) return;
	event.preventDefault();
	const below = storyBelow(cell, event.clientY);
	if (dragged.parentElement !== cell || dragged.nextElementSibling !== below) {
		cell.insertBefore(dragged, below);
	}
});

document.addEventListener('drop', (event) => {
	if (!dragged || !(event.target instanceof Element)) return;
	const cell = event.target.closest('.cell');
	if (!(cell instanceof HTMLElement)) return;
	event.preventDefault();
	dropped = true;
	const next = dragged.nextElementSibling;
	void moveCard({
		card: dragged.dataset.card ?? '',
		slice: cell.dataset.slice ?? '',
		activity: cell.dataset.activity ?? '',
		step: cell.dataset.step ?? null,
		before: next instanceof HTMLElement ? (next.dataset.card ?? null) : null
	});
});

document.addEventListener('dragend', () => {
	dragged?.classList.remove('dragging');
	dragged = null;
	if (!dropped) location.reload();
});

async function moveCard(move: Move): Promise<void> {
	const response = await fetch('/move', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(move)
	});
	if (response.ok) return;
	alert(`The card did not move: ${await response.text()}`);
	location.reload();
}

export {};
