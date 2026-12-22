<script lang="ts">
	import { t } from '#lib/i18n/index.ts';
	import { online } from '#lib/network.ts';
</script>

<span
	class="inline-flex items-center gap-2 text-sm"
	title={$online ? $t.networkOnlineHint : $t.networkOfflineHint}
>
	<span class="h-2 w-2 rounded-full {$online ? 'bg-orange-500' : 'bg-neutral-500'}"></span>
	<span class={$online ? 'text-orange-400' : 'text-neutral-400'}>
		{$online ? $t.networkOnline : $t.networkOffline}
	</span>
</span>
