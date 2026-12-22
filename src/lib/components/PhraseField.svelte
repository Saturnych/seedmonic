<script lang="ts">
	export let value = '';
	export let placeholder = '';
	export let rows = 4;
	export let secret = true;
</script>

<textarea
	class="ym-hide-content ym-disable-keys min-h-24 w-full rounded-sm bg-neutral-800/60 px-3 py-2 text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
	class:secret
	bind:value
	{rows}
	{placeholder}
	autocomplete="off"
	autocapitalize="off"
	spellcheck="false"
	aria-label={placeholder}
></textarea>
