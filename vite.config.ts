import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';

const dev = process.argv.includes('dev');
const basePath = process.env.BASE_PATH;
const base = !dev && basePath?.startsWith('/') ? (basePath as `/${string}`) : '';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			// Consult https://kit.svelte.dev/docs/integrations#preprocessors
			// for more information about preprocessors
			preprocess: [vitePreprocess()],
			appDir: 'app' /* Required as the default is _app */,
			paths: { base },
			adapter: adapter({ fallback: 'index.html' /* may differ from host to host */ }),
			prerender: {
				handleHttpError: ({ path, referrer, message }) => {
					/*
					// ignore deliberate link to shiny 404 page
					if (path === '/not-found' && referrer === '/blog/how-we-built-our-404-page') {
						return;
					}
					*/
					// otherwise fail the build
					throw new Error(message);
				}
			},
			csrf: { trustedOrigins: ['*'] }
		})
	],
	define: {
		global: 'globalThis'
	},
	resolve: {
		alias: {
			crypto: fileURLToPath(new URL('./src/lib/crypto/node-crypto.ts', import.meta.url)),
			assert: fileURLToPath(new URL('./src/lib/crypto/node-assert.cjs', import.meta.url)),
			stream: 'stream-browserify',
			events: 'events'
		}
	},
	optimizeDeps: {
		include: ['buffer', 'events', 'stream-browserify']
	},
	ssr: {
		optimizeDeps: {
			include: ['buffer', 'events', 'stream-browserify', 'bip39', 'bitcoinjs-lib', 'hdkey', 'ethereumjs-util']
		}
	},
	test: { environment: 'node', include: ['src/**/*.test.ts'] }
});
