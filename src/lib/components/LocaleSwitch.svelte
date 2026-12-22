<script lang="ts">
	import { locale, setLocale, t } from '#lib/i18n/index.ts';
</script>

<div class="flex items-center gap-2 text-sm">
	<button
		type="button"
		class="rounded-sm px-1 ring-orange-500 focus:outline-none focus-visible:ring-2"
		class:text-neutral-200={$locale === 'ru'}
		class:text-neutral-50={$locale !== 'ru'}
		aria-pressed={$locale === 'ru'}
		on:click={() => setLocale('ru')}
	>
		{$t.localeRu}
	</button>
	<span class="text-neutral-50/20" aria-hidden="true">|</span>
	<button
		type="button"
		class="rounded-sm px-1 ring-orange-500 focus:outline-none focus-visible:ring-2"
		class:text-neutral-200={$locale === 'en'}
		aria-pressed={$locale === 'en'}
		on:click={() => setLocale('en')}
	>
		{$t.localeEn}
	</button>
</div>
