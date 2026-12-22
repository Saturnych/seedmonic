<script lang="ts">
	import { t } from '$lib/i18n';
	import { online } from '$lib/network';
</script>

{#if $online}
	<p class="rounded-sm bg-orange-400/10 px-3 py-2 text-sm text-orange-200/80">{$t.onlineSecretWarning}</p>
{/if}
