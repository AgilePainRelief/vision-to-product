// Looks at the open folder again every few seconds.

import { errorText } from '../errorText.ts';
import { showProblemNotice } from './pageParts.ts';

const CHANGE_CHECK_MS = 3000;

export function checkUntil(isFinished: () => Promise<boolean>): void {
	const check = async () => {
		try {
			if (await isFinished()) return;
		} catch (error) {
			showProblemNotice(`The folder cannot be read now: ${errorText(error)}`);
			return;
		}
		setTimeout(() => void check(), CHANGE_CHECK_MS);
	};
	setTimeout(() => void check(), CHANGE_CHECK_MS);
}
