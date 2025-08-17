<script>
	import { createEventDispatcher } from 'svelte';
	import {
		Calendar,
		MapPin,
		Moon,
		Clipboard,
		User,
		Phone,
		Mail,
		Building,
		Edit2,
		Trash2,
		ChevronDown,
		ChevronUp,
		Navigation,
		Bookmark,
		AlertCircle
	} from 'lucide-svelte';

	// Props
	export let journeyItem;

	// Local state
	let expanded = false;

	// Event handling
	const dispatch = createEventDispatcher();

	function handleUpdate() {
		dispatch('update', journeyItem);
	}

	function handleDelete() {
		dispatch('delete', journeyItem);
	}

	function toggleExpand() {
		expanded = !expanded;
	}

	// Format date for display
	function formatDate(dateString) {
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}

	// Get initials for avatar
	function getInitials(name) {
		return name
			.split(' ')
			.map((word) => word[0])
			.slice(0, 2)
			.join('')
			.toUpperCase();
	}
</script>

<div
	class="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md transition-all duration-300 hover:shadow-xl"
>
	<!-- Main Card Header with enhanced gradient -->
	<div class="bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 p-5 text-white">
		<div class="flex items-center justify-between">
			<div class="flex items-center space-x-3">
				<div class="rounded-full bg-white/20 p-2">
					<Calendar size={20} class="text-white" />
				</div>
				<div>
					<h3 class="text-lg font-bold">{journeyItem.weekday}, {journeyItem.bsDate}</h3>
					<span class="text-xs font-medium text-indigo-100">({formatDate(journeyItem.date)})</span>
				</div>
			</div>

			<div class="flex space-x-2">
				<button
					class="rounded-full bg-white/10 p-2 text-white transition-all duration-200 hover:bg-white/30 focus:ring-2 focus:ring-white/50 focus:outline-none"
					on:click={handleUpdate}
					title="Edit journey"
				>
					<Edit2 size={16} />
				</button>
				<button
					class="rounded-full bg-red-400/20 p-2 text-white transition-all duration-200 hover:bg-red-400/40 focus:ring-2 focus:ring-white/50 focus:outline-none"
					on:click={handleDelete}
					title="Delete journey"
				>
					<Trash2 size={16} />
				</button>
				<button
					class="rounded-full bg-white/10 p-2 text-white transition-all duration-200 hover:bg-white/30 focus:ring-2 focus:ring-white/50 focus:outline-none"
					on:click={toggleExpand}
					title={expanded ? 'Show less' : 'Show more'}
				>
					{#if expanded}
						<ChevronUp size={16} />
					{:else}
						<ChevronDown size={16} />
					{/if}
				</button>
			</div>
		</div>
	</div>

	<!-- Journey Details with enhanced styling -->
	<div class="p-5">
		<div class="flex flex-col gap-5 md:flex-row md:items-start">
			<!-- Journey Info -->
			<div class="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2">
				<div
					class="flex items-start space-x-3 rounded-lg bg-blue-50 p-3 transition-all duration-200 hover:bg-blue-100"
				>
					<div class="rounded-full bg-blue-200 p-2 text-blue-700">
						<Navigation size={18} class="flex-shrink-0" />
					</div>
					<div>
						<div class="text-xs font-medium tracking-wider text-blue-600 uppercase">From</div>
						<div class="font-medium text-gray-800">{journeyItem.from}</div>
					</div>
				</div>

				<div
					class="flex items-start space-x-3 rounded-lg bg-green-50 p-3 transition-all duration-200 hover:bg-green-100"
				>
					<div class="rounded-full bg-green-200 p-2 text-green-700">
						<MapPin size={18} class="flex-shrink-0" />
					</div>
					<div>
						<div class="text-xs font-medium tracking-wider text-green-600 uppercase">To</div>
						<div class="font-medium text-gray-800">{journeyItem.to}</div>
					</div>
				</div>

				<div
					class="flex items-start space-x-3 rounded-lg bg-purple-50 p-3 transition-all duration-200 hover:bg-purple-100"
				>
					<div class="rounded-full bg-purple-200 p-2 text-purple-700">
						<Building size={18} class="flex-shrink-0" />
					</div>
					<div>
						<div class="text-xs font-medium tracking-wider text-purple-600 uppercase">
							Distributor
						</div>
						<div class="font-medium text-gray-800">{journeyItem.distributorName}</div>
					</div>
				</div>

				<div
					class="flex items-start space-x-3 rounded-lg bg-indigo-50 p-3 transition-all duration-200 hover:bg-indigo-100"
				>
					<div class="rounded-full bg-indigo-200 p-2 text-indigo-700">
						<Moon size={18} class="flex-shrink-0" />
					</div>
					<div>
						<div class="text-xs font-medium tracking-wider text-indigo-600 uppercase">
							Night stay
						</div>
						<div class="font-medium text-gray-800">{journeyItem.night}</div>
					</div>
				</div>

				<div
					class="col-span-1 flex items-start space-x-3 rounded-lg bg-amber-50 p-3 transition-all duration-200 hover:bg-amber-100 md:col-span-2"
				>
					<div class="rounded-full bg-amber-200 p-2 text-amber-700">
						<AlertCircle size={18} class="flex-shrink-0" />
					</div>
					<div>
						<div class="text-xs font-medium tracking-wider text-amber-600 uppercase">Remarks</div>
						<div class="font-medium text-gray-800">{journeyItem.remarks || 'No remarks'}</div>
					</div>
				</div>
			</div>

			<!-- User Info Preview -->
			<div class="rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 p-4 shadow-sm">
				<div class="flex items-center space-x-3">
					<div
						class="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-lg font-bold text-white shadow-md"
					>
						{getInitials(journeyItem.username)}
					</div>
					<div>
						<div class="font-semibold text-gray-800">{journeyItem.username}</div>
						<div class="flex items-center text-sm text-indigo-600">
							<Bookmark size={14} class="mr-1" />
							<span>{journeyItem.role}</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Expanded Details with enhanced styling -->
	{#if expanded}
		<div class="border-t border-gray-200 bg-gray-50 p-5">
			<div class="grid grid-cols-1 gap-5 md:grid-cols-2">
				<!-- User Details -->
				<div
					class="overflow-hidden rounded-xl bg-white shadow-sm transition-all duration-300 hover:shadow-md"
				>
					<div class="bg-gradient-to-r from-indigo-500 to-indigo-600 px-4 py-3">
						<h4 class="flex items-center font-bold text-white">
							<User size={16} class="mr-2" />
							User Details
						</h4>
					</div>
					<div class="space-y-3 p-4">
						<div class="flex items-center rounded-lg bg-gray-50 p-2 text-sm">
							<User size={16} class="mr-3 text-indigo-600" />
							<span class="w-20 font-medium text-gray-500">Name:</span>
							<span class="font-semibold text-gray-800">{journeyItem.username}</span>
						</div>
						<div class="flex items-center rounded-lg bg-gray-50 p-2 text-sm">
							<Phone size={16} class="mr-3 text-indigo-600" />
							<span class="w-20 font-medium text-gray-500">Phone:</span>
							<span class="font-semibold text-gray-800">{journeyItem.phoneNumber}</span>
						</div>
						<div class="flex items-center rounded-lg bg-gray-50 p-2 text-sm">
							<Mail size={16} class="mr-3 text-indigo-600" />
							<span class="w-20 font-medium text-gray-500">Email:</span>
							<span class="font-semibold text-gray-800">{journeyItem.email}</span>
						</div>
					</div>
				</div>

				<!-- Organization Details -->
				<div
					class="overflow-hidden rounded-xl bg-white shadow-sm transition-all duration-300 hover:shadow-md"
				>
					<div class="bg-gradient-to-r from-purple-500 to-purple-600 px-4 py-3">
						<h4 class="flex items-center font-bold text-white">
							<Building size={16} class="mr-2" />
							Organization Details
						</h4>
					</div>
					<div class="space-y-3 p-4">
						<div class="flex items-center rounded-lg bg-gray-50 p-2 text-sm">
							<Building size={16} class="mr-3 text-purple-600" />
							<span class="w-20 font-medium text-gray-500">Tenant:</span>
							<span class="font-semibold text-gray-800">{journeyItem.tenant.name}</span>
						</div>
						{#each journeyItem.userPath as user}
							<div class="flex items-center rounded-lg bg-gray-50 p-2 text-sm">
								<User size={16} class="mr-3 text-purple-600" />
								<span class="w-20 font-medium text-gray-500">{user.role}:</span>
								<span class="font-semibold text-gray-800">{user.username}</span>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>
	{/if}
</div>
