<script>
	export let user = {
		username: '',
		role: ''
	};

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

	const getGreeting = () => {
		const hour = new Date().getHours();
		if (hour < 12) return 'Good Morning';
		if (hour < 17) return 'Good Afternoon';
		return 'Good Evening';
	};
</script>

<section
	in:fly={{ y: -10, duration: 600, delay: 100 }}
	class="relative overflow-hidden rounded-xl border border-gray-200 bg-white p-4 text-gray-900 shadow-md"
>
	<!-- Optional: Remove or resize these if needed for compactness -->
	<div class="absolute top-0 left-0 h-24 w-24 rounded-full bg-blue-100 opacity-40 blur-xl"></div>
	<div
		class="absolute right-0 bottom-0 h-32 w-32 rounded-full bg-indigo-100 opacity-40 blur-xl"
	></div>

	<!-- Greeting Text -->
	<h1 class="text-xl font-semibold text-gray-900">
		{getGreeting()}, {user.username}!
	</h1>

	<!-- Role Information -->
	<p class="mt-1 text-sm text-gray-700">
		{getRoleLabel(user.role)}
	</p>

	<!-- Last Updated Timestamp -->
	<div
		class="mt-2 inline-block rounded-full border border-gray-200 bg-white px-3 py-1 text-xs shadow-sm"
	>
		<span class="text-gray-600">
			Last updated: {new Date().toLocaleTimeString()}
		</span>
	</div>
</section>
