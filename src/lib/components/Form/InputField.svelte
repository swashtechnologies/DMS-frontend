<script>
	import { onMount } from 'svelte';
	import FormField from './FormField.svelte';
	import { Text, Mail, Phone, Lock } from 'lucide-svelte';

	export let label = '';
	export let type = 'text';
	export let value = '';
	export let placeholder = '';
	export let required = false;
	export let error = '';
	export let id = '';
	export let icon = null;

	let Icon = Text; // Default icon

	// Function to update icon based on type
	async function updateIcon() {
		if (icon) {
			Icon = icon;
		} else {
			switch (type) {
				case 'email':
					Icon = Mail;
					break;
				case 'tel':
					Icon = Phone;
					break;
				case 'password':
					Icon = Lock;
					break;
				default:
					Icon = Text;
			}
		}
	}

	// Update icon when `type` or `icon` changes
	$: updateIcon();

	// Ensure icon is set on mount
	onMount(updateIcon);
</script>

<FormField {label} {required} {error} {id}>
	<span class="absolute inset-y-0 left-0 flex items-center pl-3">
		<svelte:component this={Icon} class="h-5 w-5 text-blue-500" />
	</span>
	<input
		{type}
		{id}
		bind:value
		{placeholder}
		class="block h-12 w-full rounded-lg border border-gray-200 bg-gray-50/50 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500"
		{required}
	/>
	<slot name="suffix" />
</FormField>
