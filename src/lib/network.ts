import { writable } from 'svelte/store';
import { browser } from '$app/environment';

export const online = writable(true);

export function initNetwork(): void {
	if (!browser) return;
	const sync = () => online.set(navigator.onLine);
	sync();
	window.addEventListener('online', sync);
	window.addEventListener('offline', sync);
}
