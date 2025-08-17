<!-- HeaderDropdown.svelte -->
<script>
	import { slide } from 'svelte/transition';

	import { Settings, UserCircle, HelpCircle, LogOut, ChevronDown } from 'lucide-svelte';

	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import mapRoleEnumToRole from '$lib/mapRoleEnumToRole';

	$: userInitials = ($userStore.role !== 'ADMIN' ? $userStore.username : 'Super Administrator')
		.split(' ')
		.map((word) => word.charAt(0))
		.join('')
		.toUpperCase();

	$: userRole = mapRoleEnumToRole($userStore.role);

	let isOpen = false;

	const menuItems = [
		{
			icon: UserCircle,
			label: 'Profile',
			onClick: () => console.log('Profile clicked')
		},
		{
			icon: Settings,
			label: 'Settings',
			onClick: () => console.log('Settings clicked')
		},
		{
			icon: HelpCircle,
			label: 'Help & Support',
			onClick: () => console.log('Help clicked')
		},
		{
			type: 'divider'
		},
		{
			icon: LogOut,
			label: 'Sign Out',
			onClick: () => console.log('Sign out clicked'),
			danger: true
		}
	];

	function handleClick(callback) {
		callback();
		isOpen = false;
	}

	function clickOutside(node) {
		const handleClick = (event) => {
			if (!node.contains(event.target)) {
				node.dispatchEvent(new CustomEvent('click_outside'));
			}
		};

		document.addEventListener('click', handleClick, true);

		return {
			destroy() {
				document.removeEventListener('click', handleClick, true);
			}
		};
	}
</script>

<div class="relative z-50" use:clickOutside on:click_outside={() => (isOpen = false)}>
	<button
		on:click={() => (isOpen = !isOpen)}
		class="group flex items-center space-x-3 rounded-lg p-1.5 transition-all duration-200 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
	>
		<!-- Avatar -->
		<div
			class="relative flex h-8 w-8 items-center justify-center rounded-full border border-blue-50 bg-gradient-to-br from-blue-100 to-blue-50 shadow-inner"
		>
			<span class="text-sm font-medium text-blue-600">{userInitials}</span>
			<div
				class="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-400"
			></div>
		</div>

		<!-- User Info -->
		<div class="hidden text-left lg:block">
			<p class="text-sm font-medium text-gray-800 transition-colors group-hover:text-gray-900">
				{$userStore.username}
			</p>
			<p class="text-xs text-gray-500 transition-colors group-hover:text-gray-600">
				{userRole}
			</p>
		</div>

		<ChevronDown class="h-4 w-4 text-gray-400 transition-transform duration-200" />
	</button>

	{#if isOpen}
		<div class="absolute right-0 mt-2 w-56 origin-top-right" transition:slide={{ duration: 200 }}>
			<div class="ring-opacity-5 rounded-xl bg-white p-1 shadow-lg ring-1 ring-black">
				<!-- User Info Section -->
				<div class="px-3 py-2">
					<div class="flex items-center space-x-3">
						<div
							class="relative flex h-10 w-10 items-center justify-center rounded-full bg-blue-100"
						>
							<span class="text-sm font-medium text-blue-600">{userInitials}</span>
							<div
								class="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-400"
							></div>
						</div>
						<div class="flex flex-col">
							<span class="text-sm font-medium text-gray-900">{$userStore.username}</span>
							<span class="text-xs text-gray-500">{userRole}</span>
						</div>
					</div>
				</div>

				<div class="my-1 h-px bg-gray-100"></div>

				<!-- Menu Items -->
				{#each menuItems as item}
					{#if item.type === 'divider'}
						<div class="my-1 h-px bg-gray-100"></div>
					{:else}
						<button
							on:click={() => handleClick(item.onClick)}
							class="flex w-full items-center space-x-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-gray-50"
							class:text-red-600={item.danger}
							class:hover:bg-red-50={item.danger}
						>
							<svelte:component this={item.icon} class="h-4 w-4" />
							<span class="font-medium" class:text-gray-700={!item.danger}>{item.label}</span>
						</button>
					{/if}
				{/each}
			</div>
		</div>
	{/if}
</div>
