import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	plugins: [sveltekit()],
	resolve: {
		alias: {
			buffer: 'buffer',
			crypto: fileURLToPath(new URL('./src/lib/crypto/node-crypto.ts', import.meta.url)),
			assert: fileURLToPath(new URL('./src/lib/crypto/node-assert.ts', import.meta.url)),
			stream: 'stream-browserify',
			events: 'events'
		}
	},
	test: {
		environment: 'node',
		include: ['src/**/*.test.ts']
	},
	/*
	server: {
		fs: {
			// Allow serving files from one level up to the project root
			allow: ['..'],
		}
	},
	*/
});
