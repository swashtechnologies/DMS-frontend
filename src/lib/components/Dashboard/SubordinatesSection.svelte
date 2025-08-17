<script>
	import { onMount } from 'svelte';
	import { writable } from 'svelte/store';
	import { fetchWithCache } from '$lib/cache';
	import { createSubordinatesKey } from '$lib/cache';
	import { getDirectSubordinateRoles } from '$lib/roleSuperiorSubordinatesMap';
	import { createEventDispatcher } from 'svelte';
	import { addToast } from '$lib/viewmodels/ToastViewModel';
	import createAssetUrl from '$lib/createAssetUrl';
	// Import Lucide icons
	import {
		Users,
		Store,
		ArrowRight,
		Mail,
		Phone,
		Briefcase,
		CreditCard,
		User,
		ChevronRight
	} from 'lucide-svelte';

	// Ensure user object contains tenantId and _id as needed
	export let user = {
		username: '',
		role: '',
		tenantId: '',
		_id: '',
		email: '',
		phoneNumber: '',
		documentNumber: ''
	};
	const subordinates = writable([]);
	const dispath = createEventDispatcher();

	// Function to handle card click
	function handleCardClick(item) {
		// Dispatch a custom event with the selected item
		const event = new CustomEvent('itemSelected', {
			detail: { item },
			bubbles: true
		});

		dispath('itemSelected', event);

		console.log('Selected item:', item);
	}

	onMount(async () => {
		const key = createSubordinatesKey(user.role === 'ADMIN' ? '' : user.tenantId, user._id);
		let endpoint, payload;
		if (user.role === 'DSE') {
			// For DSE role, fetch outlet list instead of user list.
			endpoint = '/outlet/list';
			payload = { dseId: user._id }; // Adjust parameter as needed by your API
		} else {
			// For ADMIN or other roles, fetch the subordinate users list.
			endpoint = '/user/list';
			payload = { reportsTo: user._id, role: getDirectSubordinateRoles(user.role) };
		}
		try {
			const response = await fetchWithCache(key, endpoint, payload);
			subordinates.set(response);
		} catch (error) {
			addToast({
				type: 'error',
				message:
					user.role === 'DSE' ? 'Could not fetch outlet list' : 'Could not fetch subordinates'
			});
			console.error('Error fetching data:', error);
		}
	});

	// Helper function to get the role label
	function getRoleLabel(role) {
		const roles = {
			ADMIN: 'Administrator',
			SUPPLIER: 'Supplier',
			NSM: 'National Sales Manager',
			RSM: 'Regional Sales Manager',
			ASM: 'Area Sales Manager',
			STL: 'Sales Team Leader',
			DIST: 'Distributor',
			DSE: 'Distributor Sales Executive'
		};
		return roles[role] || role;
	}

	// Helper function to get role-specific color classes
	function getRoleColorClasses(role) {
		const colorMap = {
			ADMIN: 'from-purple-600 to-indigo-700',
			SUPPLIER: 'from-emerald-600 to-teal-700',
			NSM: 'from-blue-600 to-indigo-700',
			RSM: 'from-sky-600 to-blue-700',
			ASM: 'from-cyan-600 to-sky-700',
			STL: 'from-teal-600 to-cyan-700',
			DIST: 'from-amber-600 to-orange-700',
			DSE: 'from-orange-600 to-amber-700'
		};
		return colorMap[role] || 'from-blue-600 to-indigo-700';
	}
</script>

<section class="rounded-2xl bg-gradient-to-b from-slate-50 to-white p-6 shadow-sm">
	<div class="mx-auto max-w-7xl">
		<!-- Header -->
		<div class="mb-8 flex items-center justify-between">
			<div class="flex items-center gap-3">
				<div class="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 shadow-md">
					{#if user.role === 'DSE'}
						<Store size={20} color="white" />
					{:else}
						<Users size={20} color="white" />
					{/if}
				</div>
				<h2
					class="bg-gradient-to-r from-indigo-700 to-blue-700 bg-clip-text text-2xl font-bold text-transparent"
				>
					{user.role === 'DSE' ? 'Assigned Outlets' : 'Team Members'}
				</h2>
			</div>

			<div
				class="flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 shadow-sm"
			>
				<Users size={16} />
				<span>People Working Under You</span>
			</div>
		</div>

		<!-- Cards Grid -->
		<div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
			{#if $subordinates && $subordinates.length > 0}
				{#each $subordinates as item}
					<!-- Different card layouts based on if this is a user or outlet -->
					{#if user.role === 'DSE'}
						<!-- Outlet Card -->
						<div
							class="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
							style="transform-style: preserve-3d;"
							on:click={() => handleCardClick(item)}
							on:keydown={(e) => e.key === 'Enter' && handleCardClick(item)}
							tabindex="0"
							role="button"
						>
							<div class="relative h-28 bg-gradient-to-r from-blue-500 to-blue-600">
								<div class="absolute -bottom-10 left-1/2 -translate-x-1/2">
									{#if item.storePicture}
										<div
											class="h-20 w-20 overflow-hidden rounded-full border-4 border-white bg-white shadow-md"
										>
											<img
												src={createAssetUrl(item.storePicture)}
												alt={item.name}
												class="h-full w-full object-cover"
											/>
										</div>
									{:else}
										<div
											class="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-blue-500 to-blue-600 shadow-md"
										>
											<Store size={30} color="white" />
										</div>
									{/if}
								</div>
							</div>

							<div class="mt-12 px-5 text-center">
								<h3 class="truncate text-lg font-semibold text-gray-800">{item.name}</h3>
								<span
									class="mt-1 inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700"
								>
									{item.outletType}
								</span>
							</div>

							<div class="flex-1 space-y-3 p-5">
								<div class="flex items-center gap-3 py-1">
									<User size={16} class="flex-shrink-0 text-blue-600" />
									<span class="truncate text-sm text-gray-700">{item.ownerName}</span>
								</div>
								<div class="flex items-center gap-3 py-1">
									<Phone size={16} class="flex-shrink-0 text-blue-600" />
									<span class="truncate text-sm text-gray-700">{item.phoneNumber}</span>
								</div>
								<div class="flex items-center gap-3 py-1">
									<Mail size={16} class="flex-shrink-0 text-blue-600" />
									<span class="truncate text-sm text-gray-700">{item.email}</span>
								</div>
								<div class="flex items-center gap-3 py-1">
									<CreditCard size={16} class="flex-shrink-0 text-blue-600" />
									<span class="truncate text-sm text-gray-700"
										>{item.documentType}: {item.documentNumber}</span
									>
								</div>
							</div>

							<div class="border-t border-gray-100 p-4">
								<button
									class="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100"
								>
									View Details
									<ChevronRight size={16} class="transition-transform group-hover:translate-x-1" />
								</button>
							</div>
						</div>
					{:else}
						<!-- User Card -->
						<div
							class="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
							style="transform-style: preserve-3d;"
							on:click={() => handleCardClick(item)}
							on:keydown={(e) => e.key === 'Enter' && handleCardClick(item)}
							tabindex="0"
							role="button"
						>
							<div class="relative h-28 bg-gradient-to-r from-indigo-500 to-indigo-600">
								<div class="absolute -bottom-10 left-1/2 -translate-x-1/2">
									{#if item.profilePicture}
										<div
											class="h-20 w-20 overflow-hidden rounded-full border-4 border-white bg-white shadow-md"
										>
											<img
												src={createAssetUrl(item.profilePicture)}
												alt={item.username}
												class="h-full w-full object-cover"
											/>
										</div>
									{:else}
										<div
											class="h-20 w-20 rounded-full border-4 border-white bg-gradient-to-br {getRoleColorClasses(
												item.role
											)} flex items-center justify-center shadow-md"
										>
											<User size={30} color="white" />
										</div>
									{/if}
								</div>
							</div>

							<div class="mt-12 px-5 text-center">
								<h3 class="truncate text-lg font-semibold text-gray-800">{item.username}</h3>
								<span
									class="mt-1 inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700"
								>
									{getRoleLabel(item.role)}
								</span>
							</div>

							<div class="flex-1 space-y-3 p-5">
								<div class="flex items-center gap-3 py-1">
									<Phone size={16} class="flex-shrink-0 text-indigo-600" />
									<span class="truncate text-sm text-gray-700">{item.phoneNumber}</span>
								</div>
								<div class="flex items-center gap-3 py-1">
									<Mail size={16} class="flex-shrink-0 text-indigo-600" />
									<span class="truncate text-sm text-gray-700">{item.email}</span>
								</div>
								{#if item.businessName}
									<div class="flex items-center gap-3 py-1">
										<Briefcase size={16} class="flex-shrink-0 text-indigo-600" />
										<span class="truncate text-sm text-gray-700">{item.businessName}</span>
									</div>
								{/if}
								<div class="flex items-center gap-3 py-1">
									<CreditCard size={16} class="flex-shrink-0 text-indigo-600" />
									<span class="truncate text-sm text-gray-700"
										>{item.documentType || 'ID'}: {item.documentNumber}</span
									>
								</div>
							</div>

							<div class="border-t border-gray-100 p-4">
								<button
									class="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
								>
									View Details
									<ChevronRight size={16} class="transition-transform group-hover:translate-x-1" />
								</button>
							</div>
						</div>
					{/if}
				{/each}
			{:else}
				<div
					class="col-span-full flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white p-10"
				>
					{#if user.role === 'DSE'}
						<div class="mb-4 rounded-full bg-blue-50 p-4">
							<Store class="h-10 w-10 text-blue-500" />
						</div>
						<p class="font-medium text-gray-500">No outlets assigned yet</p>
						<p class="mt-1 text-sm text-gray-400">Outlets will appear here once assigned</p>
					{:else}
						<div class="mb-4 rounded-full bg-indigo-50 p-4">
							<Users class="h-10 w-10 text-indigo-500" />
						</div>
						<p class="font-medium text-gray-500">No team members found</p>
						<p class="mt-1 text-sm text-gray-400">Team members will appear here once assigned</p>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>
