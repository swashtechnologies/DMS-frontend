<script>
	import fetchTenants from '../../TenantManagement/services/fetchTenants';
	import { writable } from 'svelte/store';

	const filters = writable({
		tenantId: ''
	});
</script>

<div class="mx-auto min-h-screen max-w-7xl bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
	<!-- Attractive Header -->
	<div class="mb-8 text-center">
		<h1 class="mb-4 text-4xl font-extrabold text-blue-600 sm:text-5xl lg:text-6xl">
			Backup Manager
		</h1>
		<p class="mx-auto max-w-3xl text-xl text-gray-600">Manage the system backups</p>
	</div>
</div>
