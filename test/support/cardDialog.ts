import type { Page } from 'playwright/test';

export async function saveNewTitle(page: Page, title: string): Promise<void> {
	const dialog = page.locator('dialog.card');
	await dialog.getByRole('button', { name: 'Edit' }).click();
	await dialog.getByLabel('Title').fill(title);
	await dialog.getByRole('button', { name: 'Save' }).click();
}
