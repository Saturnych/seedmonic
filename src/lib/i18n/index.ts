import { derived, writable } from 'svelte/store';
import { browser } from '$app/environment';
import en, { type Messages } from './en';
import ru from './ru';

export type Locale = 'ru' | 'en';

const KEY = 'seedmonic-locale';

const dictionaries: Record<Locale, Messages> = { en, ru };

function readInitial(): Locale {
	if (!browser) return 'ru';
	const saved = localStorage.getItem(KEY);
	if (saved === 'ru' || saved === 'en') return saved;
	return navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en';
}

export const locale = writable<Locale>('ru');

export const t = derived(locale, ($locale) => dictionaries[$locale]);

export function initLocale(): void {
	locale.set(readInitial());
}

export function setLocale(next: Locale): void {
	locale.set(next);
	if (browser) localStorage.setItem(KEY, next);
}
