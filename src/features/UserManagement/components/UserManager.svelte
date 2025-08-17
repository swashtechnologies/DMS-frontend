<script>
	import { onMount } from 'svelte';
	import { fade, slide } from 'svelte/transition';
	import {
		Search,
		Plus,
		Trash,
		Edit,
		User,
		Building,
		XCircle,
		Filter,
		Download
	} from 'lucide-svelte';
	import {
		users,
		roles,
		userFilters,
		userFiltersForm,
		tenantList,
		isUsersLoading,
		modalState,
		selectedUser,
		isOperationOngoing
	} from '../viewmodels/UserManagerViewModel';
	import {
		openCreateUserModal,
		openDeleteUserModal,
		openUpdateUserModal,
		handleFilterChange,
		listFilteredUsers,
		clearFilters,
		applyFilters,
		closeCreateUserModal,
		closeDeleteUserModal,
		closeUpdateUserModal,
		initializeTenantsList,
		setSelectedUser
	} from '../viewmodels/UserManagerViewModel';
	import UserCreateForm from './UserCreateForm.svelte';
	import UserEditForm from './UserEditForm.svelte';
	import ExcelExportUser from './ExcelExportUser.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import { userStore } from '$lib/viewmodels/ProfileViewModel';

	import DeleteUserContent from './DeleteUserContent.svelte';

	onMount(async () => {
		if ($userStore.role == 'ADMIN') {
			await initializeTenantsList();
		}

		await listFilteredUsers();
	});
</script>

{#if !$modalState.create && !$modalState.update && !$modalState.delete}
	<div class="container mx-auto max-w-6xl p-6">
		<div class="mb-8 flex items-center justify-between">
			<h1 class="text-3xl font-bold text-gray-800">User Management</h1>
			<div class="flex space-x-3">
				{#if $users && $users.length > 0}
					<ExcelExportUser users={$users} tenantList={$tenantList} />
				{/if}
				<button
					on:click={openCreateUserModal}
					disabled={$isOperationOngoing}
					class="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="mr-2 h-5 w-5"
						viewBox="0 0 20 20"
						fill="currentColor"
					>
						<path
							fill-rule="evenodd"
							d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
							clip-rule="evenodd"
						/>
					</svg>
					Create User
				</button>
			</div>
		</div>

		<!-- Filter Section -->
		<div class="mb-8 rounded-lg bg-gray-50 p-6 shadow-sm">
			<div class="mb-4 flex items-center">
				<Filter class="mr-2 h-5 w-5 text-blue-600" />
				<h3 class="text-lg font-semibold text-gray-900">Filter Users</h3>
			</div>

			<div class="grid grid-cols-1 gap-4 md:grid-cols-4">
				<!-- Username Filter -->
				<div>
					<label for="filter-username" class="mb-1 block text-sm font-medium text-gray-700"
						>Username</label
					>
					<input
						id="filter-username"
						type="text"
						class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
						placeholder="Search by username"
						bind:value={$userFiltersForm.username}
						on:input={(event) => handleFilterChange('username', event.target.value)}
					/>
				</div>

				<!-- Email Filter -->
				<div>
					<label for="filter-email" class="mb-1 block text-sm font-medium text-gray-700"
						>Email</label
					>
					<input
						id="filter-email"
						type="text"
						class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
						placeholder="Search by email"
						bind:value={$userFiltersForm.email}
						on:input={(event) => handleFilterChange('email', event.target.value)}
					/>
				</div>

				<!-- Tenant Filter -->
				{#if $userStore?.role === 'ADMIN'}
					<div>
						<label for="filter-tenant" class="mb-1 block text-sm font-medium text-gray-700"
							>Tenant</label
						>
						<select
							id="filter-tenant"
							class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
							on:change={(event) => handleFilterChange('tenantId', event.target.value)}
							bind:value={$userFiltersForm.tenantId}
						>
							<option value="">All Tenants</option>
							{#each $tenantList as tenant}
								<option value={tenant._id}>{tenant.name}</option>
							{/each}
						</select>
					</div>
				{/if}

				<!-- Role Filter -->
				<div>
					<label for="filter-role" class="mb-1 block text-sm font-medium text-gray-700">Role</label>
					<select
						id="filter-role"
						class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
						on:change={(event) => handleFilterChange('role', event.target.value)}
						bind:value={$userFiltersForm.role}
					>
						<option value="">All Roles</option>
						{#each $roles as role}
							<option value={role.value}>{role.label}</option>
						{/each}
					</select>
				</div>
			</div>

			<!-- Filter Action Buttons -->
			<div class="mt-4 flex justify-end space-x-3">
				<button
					type="button"
					class="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-all duration-200 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					on:click={clearFilters}
				>
					<XCircle class="mr-1.5 h-4 w-4" />
					Clear Filters
				</button>
				<button
					type="button"
					class="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					on:click={applyFilters}
				>
					<Filter class="mr-1.5 h-4 w-4" />
					Apply Filters
				</button>
			</div>
		</div>

		{#if $isUsersLoading}
			<div class="flex h-64 items-center justify-center">
				<div class="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
			</div>
		{:else if !$users || $users.length === 0}
			<div
				transition:fade
				class="rounded-lg border border-gray-200 bg-white p-8 text-center shadow-sm"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="mx-auto mb-4 h-16 w-16 text-gray-400"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
					/>
				</svg>
				<h3 class="mb-2 text-lg font-medium text-gray-900">No Users Found</h3>
				<p class="mb-6 text-gray-500">Get started by creating your first user.</p>
				<button
					on:click={openCreateUserModal}
					disabled={$isOperationOngoing}
					class="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
				>
					Create User
				</button>
			</div>
		{:else}
			<div
				transition:fade
				class="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
			>
				<div class="overflow-x-auto">
					<table class="w-full table-auto border-collapse">
						<thead>
							<tr class="border-b border-gray-200 bg-gray-50">
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
								>
									Name
								</th>
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
								>
									Email
								</th>
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
								>
									Phone
								</th>
								<th
									class="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase"
								>
									Role
								</th>
								<th
									class="px-6 py-3 text-right text-xs font-medium tracking-wider text-gray-500 uppercase"
								>
									Actions
								</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-gray-200">
							{#each $users as user (user._id)}
								<tr transition:slide class="hover:bg-gray-50">
									<td class="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-900">
										{user.username}
									</td>
									<td class="px-6 py-4 text-sm whitespace-nowrap text-gray-500">
										{user.email}
									</td>
									<td class="px-6 py-4 text-sm whitespace-nowrap text-gray-500">
										{user.phoneNumber || 'N/A'}
									</td>
									<td class="px-6 py-4 text-sm whitespace-nowrap text-gray-500">
										<span
											class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium
                                    {user.role.toUpperCase() === 'ADMIN'
												? 'bg-purple-100 text-purple-800'
												: user.role.toUpperCase() === 'MANAGER'
													? 'bg-blue-100 text-blue-800'
													: 'bg-green-100 text-green-800'}"
										>
											{user.role}
										</span>
									</td>
									<td class="px-6 py-4 text-right text-sm font-medium whitespace-nowrap">
										<!-- Edit Button -->
										<button
											on:click={() => {
												setSelectedUser(user);
												openUpdateUserModal();
											}}
											disabled={$isOperationOngoing}
											class="mr-2 inline-flex items-center rounded-md bg-yellow-100 px-3 py-1 text-yellow-700 transition-colors hover:bg-yellow-200 focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
										>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="mr-1.5 h-4 w-4"
												viewBox="0 0 20 20"
												fill="currentColor"
											>
												<path
													d="M17.414 2.586a2 2 0 00-2.828 0L8 9.172V13h3.828l6.586-6.586a2 2 0 000-2.828l-1-1zM7 14v2h2l6.586-6.586-2-2L7 14z"
												/>
											</svg>
											Edit
										</button>

										<!-- Delete Button -->
										{#if $userStore.role == 'ADMIN' || $userStore.role == 'NSM'}
											<button
												on:click={() => {
													setSelectedUser(user);
													openDeleteUserModal();
												}}
												disabled={$isOperationOngoing}
												class="inline-flex items-center rounded-md bg-red-100 px-3 py-1 text-red-700 transition-colors hover:bg-red-200 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
											>
												<svg
													xmlns="http://www.w3.org/2000/svg"
													class="mr-1.5 h-4 w-4"
													viewBox="0 0 20 20"
													fill="currentColor"
												>
													<path
														fill-rule="evenodd"
														d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
														clip-rule="evenodd"
													/>
												</svg>
												Delete
											</button>
										{/if}
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</div>
		{/if}
	</div>
{/if}

{#if $modalState.create}
	<UserCreateForm on:close={closeCreateUserModal} />
{/if}

{#if $modalState.update}
	<UserEditForm user={$selectedUser} on:close={closeUpdateUserModal} />
{/if}

<Modal isOpen={$modalState.delete} on:close={closeDeleteUserModal}>
	<DeleteUserContent bind:user={$selectedUser} />
</Modal>
