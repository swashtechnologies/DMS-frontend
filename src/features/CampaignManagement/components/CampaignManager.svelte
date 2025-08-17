<script>
	import {
		campaignList,
		modalStatus,
		updateModalStatus,
		selectedCampaign,
		isCampaignLoading,
		availableTenants
	} from '../viewmodels/CampaignViewModel';
	import { onMount } from 'svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';
	import {
		handleFetchCampaigns,
		fetchAvailableTenants,
		handleDeleteCampaign
	} from '../viewmodels/CampaignViewModel';
	import Modal from '$lib/components/Modal.svelte';
	import DeleteCampaignContent from './DeleteCampaignContent.svelte';
	import CampaignWizard from './CampaignWizard.svelte';
	import CampaignItem from './CampaignItem.svelte';

	// Filter state
	let selectedTenantId = '';
	let searchQuery = '';
	let statusFilter = 'ALL';

	// Filtered campaigns computed property
	$: filteredCampaigns = $campaignList.filter((campaign) => {
		// Tenant filter
		if (selectedTenantId && campaign.tenantId !== selectedTenantId) {
			return false;
		}

		// Status filter
		if (statusFilter !== 'ALL') {
			const now = new Date();
			const startDate = new Date(campaign.startDate);
			const endDate = new Date(campaign.endDate);

			let currentStatus;
			if (now < startDate) currentStatus = 'UPCOMING';
			else if (now > endDate) currentStatus = 'EXPIRED';
			else currentStatus = campaign.status;

			if (statusFilter !== currentStatus) {
				return false;
			}
		}

		// Search query filter
		if (searchQuery) {
			const query = searchQuery.toLowerCase();
			return (
				campaign.name.toLowerCase().includes(query) ||
				campaign.code.toLowerCase().includes(query) ||
				campaign.description.toLowerCase().includes(query)
			);
		}

		return true;
	});

	function handleCampaignDelete(event) {
		const campaignId = event.detail.id;
		updateModalStatus('delete', true);
		$selectedCampaign = $campaignList.find((c) => c._id === campaignId);
	}

	function handleCampaignEdit(campaign) {
		$selectedCampaign = campaign;
		updateModalStatus('update', true);
	}

	onMount(() => {
		handleFetchCampaigns();
		fetchAvailableTenants();
	});
</script>

{#if !$modalStatus.create && !$modalStatus.update && !$modalStatus.delete}
	<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
		<!-- Attractive Header -->
		<div class="mb-8 text-center">
			<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
				Campaign Manager
			</h1>
			<p class="mx-auto max-w-3xl text-xl text-gray-600">Manage your marketing campaigns</p>
		</div>

		<!-- Create Campaign Button -->
		{#if $userStore.role == 'ADMIN'}
			<div class="mb-6 flex justify-center">
				<button
					on:click={() => updateModalStatus('create', true)}
					class="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:scale-105 hover:from-blue-600 hover:to-indigo-700 focus:outline-none"
				>
					+ Create New Campaign
				</button>
			</div>
		{/if}

		<!-- Filters Row -->
		<div class="mb-8 rounded-lg bg-white p-4 shadow-md">
			<div class="grid grid-cols-1 gap-4 md:grid-cols-4">
				<!-- Tenant Filter -->
				<div>
					<label for="tenant-filter" class="block text-sm font-medium text-gray-700">Tenant</label>
					<select
						id="tenant-filter"
						bind:value={selectedTenantId}
						class="mt-1 block w-full rounded-md border-gray-300 py-2 pr-10 pl-3 text-base focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm"
					>
						<option value="">All Tenants</option>
						{#each $availableTenants as tenant}
							<option value={tenant._id}>{tenant.name}</option>
						{/each}
					</select>
				</div>

				<!-- Status Filter -->
				<div>
					<label for="status-filter" class="block text-sm font-medium text-gray-700">Status</label>
					<select
						id="status-filter"
						bind:value={statusFilter}
						class="mt-1 block w-full rounded-md border-gray-300 py-2 pr-10 pl-3 text-base focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm"
					>
						<option value="ALL">All Status</option>
						<option value="ACTIVE">Active</option>
						<option value="INACTIVE">Inactive</option>
						<option value="UPCOMING">Upcoming</option>
						<option value="EXPIRED">Expired</option>
					</select>
				</div>

				<!-- Search Box -->
				<div class="md:col-span-2">
					<label for="search" class="block text-sm font-medium text-gray-700">Search</label>
					<div class="relative mt-1 rounded-md shadow-sm">
						<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
							<!-- Search Icon -->
							<svg
								class="h-5 w-5 text-gray-400"
								xmlns="http://www.w3.org/2000/svg"
								viewBox="0 0 20 20"
								fill="currentColor"
								aria-hidden="true"
							>
								<path
									fill-rule="evenodd"
									d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
									clip-rule="evenodd"
								/>
							</svg>
						</div>
						<input
							type="text"
							name="search"
							id="search"
							bind:value={searchQuery}
							class="block w-full rounded-md border-gray-300 pl-10 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
							placeholder="Search campaigns..."
						/>
					</div>
				</div>
			</div>
		</div>

		<!-- Campaign List -->
		{#if $isCampaignLoading}
			<div class="flex h-32 items-center justify-center">
				<div
					class="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-blue-500"
				></div>
			</div>
		{:else if filteredCampaigns.length === 0}
			<div
				class="flex flex-col items-center justify-center rounded-lg bg-white py-16 text-center shadow-sm"
			>
				<svg
					class="mb-4 h-16 w-16 text-gray-400"
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
					/>
				</svg>
				<h3 class="text-lg font-medium text-gray-900">No campaigns found</h3>
				<p class="mt-1 text-sm text-gray-500">
					{searchQuery || selectedTenantId || statusFilter !== 'ALL'
						? 'Try adjusting your filters or create a new campaign.'
						: 'Get started by creating your first campaign.'}
				</p>
				{#if $userStore.role == 'ADMIN'}
					<button
						on:click={() => updateModalStatus('create', true)}
						class="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
					>
						Create Campaign
					</button>
				{/if}
			</div>
		{:else}
			<div class="flex flex-col gap-4">
				{#each filteredCampaigns as campaign (campaign._id)}
					<div
						class="cursor-pointer transition-transform duration-200 hover:scale-102"
						on:click={() => handleCampaignEdit(campaign)}
					>
						<CampaignItem {campaign} on:delete={handleCampaignDelete} />
					</div>
				{/each}
			</div>

			<!-- Pagination could be added here if needed -->
		{/if}
	</div>
{/if}

{#if $modalStatus.create}
	<CampaignWizard on:close={() => updateModalStatus('create', false)} />
{/if}

{#if $modalStatus.update}
	<CampaignWizard
		campaign={$selectedCampaign}
		on:close={() => updateModalStatus('update', false)}
	/>
{/if}

<Modal
	isOpen={$modalStatus.delete}
	on:close={() => {
		updateModalStatus('delete', false);
	}}
>
	<DeleteCampaignContent
		on:confirm={(event) => handleDeleteCampaign(event.detail._id)}
		campaign={$selectedCampaign}
	/>
</Modal>
