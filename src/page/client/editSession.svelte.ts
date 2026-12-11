// One edit in a dialog: the draft, whether its file changed on disk, and saving it.

import { CONFLICT } from '../../map/changeRefused.ts';
import type { TextEdit } from '../textEdit.ts';

interface Options<Edit extends TextEdit> {
	noun: string;
	savePath: string;
	freshEdit: (edit: Edit) => Promise<Edit | null>;
	onsaved: () => Promise<void>;
}

function textOf({ title, sections }: TextEdit): string {
	return JSON.stringify({ title, sections });
}

export class EditSession<Edit extends TextEdit> {
	draft: Edit | null = $state(null);
	changedOnDisk = $state(false);
	saveError = $state('');
	readonly noun: string;
	#openedText = '';
	readonly #options: Options<Edit>;

	constructor(options: Options<Edit>) {
		this.noun = options.noun;
		this.#options = options;
	}

	start(edit: Edit): void {
		this.draft = edit;
		this.#openedText = textOf(edit);
		this.changedOnDisk = false;
		this.saveError = '';
	}

	stop(): void {
		this.draft = null;
	}

	isChanged(): boolean {
		return this.draft !== null && textOf(this.draft) !== this.#openedText;
	}

	confirmDiscard(): boolean {
		return !this.isChanged() || confirm(`Discard your changes to this ${this.noun}?`);
	}

	async save(): Promise<void> {
		if (!this.draft) return;
		const response = await fetch(this.#options.savePath, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(this.draft)
		});
		if (response.status === CONFLICT) {
			this.changedOnDisk = true;
			return;
		}
		if (!response.ok) {
			this.saveError = await response.text();
			return;
		}
		this.stop();
		await this.#options.onsaved();
	}

	async loadNewText(): Promise<void> {
		const fresh = this.draft && (await this.#options.freshEdit(this.draft));
		if (fresh) this.start(fresh);
	}

	async keepMine(): Promise<void> {
		const editing = this.draft;
		const fresh = editing && (await this.#options.freshEdit(editing));
		if (!editing || this.draft !== editing) return;
		if (!fresh) {
			this.saveError = `The ${this.noun} is gone.`;
			return;
		}
		editing.before = fresh.before;
		this.changedOnDisk = false;
	}

	async checkFile(): Promise<void> {
		const editing = this.draft;
		const fresh = editing && (await this.#options.freshEdit(editing));
		if (editing && this.draft === editing && fresh?.before !== editing.before) {
			this.changedOnDisk = true;
		}
	}
}
