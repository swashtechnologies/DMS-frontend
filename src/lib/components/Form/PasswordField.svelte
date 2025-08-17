<script>
	import { Eye, EyeOff } from 'lucide-svelte';
	import InputField from './InputField.svelte';

	export let label = '';
	export let value = '';
	export let required = false;
	export let error = '';
	export let id = '';

	let showPassword = false;
</script>

<InputField type={showPassword ? 'text' : 'password'} {label} bind:value {required} {error} {id}>
	<div slot="suffix">
		<button
			type="button"
			on:click={() => (showPassword = !showPassword)}
			class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 transition-colors duration-200 hover:text-blue-500 focus:outline-none"
		>
			<svelte:component this={showPassword ? EyeOff : Eye} class="h-5 w-5" />
		</button>
	</div>
</InputField>
