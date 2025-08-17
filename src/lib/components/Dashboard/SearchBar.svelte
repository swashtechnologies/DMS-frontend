<script>
	import { Search } from 'lucide-svelte';
	import SearchSuggestions from './SearchSuggestions.svelte';
	import { createEventDispatcher } from 'svelte';

	export let sections = [];

	let searchQuery = '';
	let showSuggestions = false;
	let searchResults = [];
	const dispatch = createEventDispatcher();

	// Helper function to normalize search query (lowercase)
	const normalize = (str) => str.toLowerCase();

	// Helper function to check if the search term is a match (exact or partial)
	const isMatch = (target, query) => target.includes(query);

	// Function to rank results based on exact match or partial match
	const rankMatch = (target, query) => {
		if (target === query) return 3; // Exact match
		if (isMatch(target, query)) return 2; // Partial match
		return 0; // No match
	};

	// Function to process subsections and their items
	const processSubsection = (section, subsection, query) => {
		const subsectionRank = rankMatch(subsection.label.toLowerCase(), query);

		// Add subsection to results if there's a match
		const results =
			subsectionRank > 0
				? [
						{
							section: section.label,
							subsection: subsection.label,
							type: 'subsection',
							rank: subsectionRank
						}
					]
				: [];

		// Process each item within the subsection
		subsection.items.forEach((item) => {
			const itemRank = rankMatch(item.label.toLowerCase(), query);
			if (itemRank > 0) {
				results.push({
					section: section.label,
					subsection: subsection.label,
					item,
					type: 'item',
					rank: itemRank
				});
			}
		});

		return results;
	};

	// Function to handle search query input and populate results
	function handleSearch() {
		if (searchQuery.length === 0) {
			searchResults = [];
			return;
		}

		const lowercasedQuery = normalize(searchQuery);
		const results = [];

		// Process each section and its subsections
		sections.forEach((section) => {
			if (section.subsections) {
				section.subsections.forEach((subsection) => {
					results.push(...processSubsection(section, subsection, lowercasedQuery));
				});
			}
		});

		// Sort results by rank (higher rank first)
		searchResults = results.sort((a, b) => b.rank - a.rank);
	}

	// Show suggestions when input is focused
	function handleFocus() {
		showSuggestions = true;
	}

	// Hide suggestions when input loses focus
	function handleBlur() {
		setTimeout(() => {
			showSuggestions = false;
		}, 200);
	}
</script>

<div class="relative z-50">
	<div class="relative">
		<input
			type="text"
			bind:value={searchQuery}
			on:input={handleSearch}
			on:focus={handleFocus}
			on:blur={handleBlur}
			placeholder="Search..."
			class="w-64 rounded-lg border border-gray-200 py-2 pr-4 pl-10 text-sm focus:border-blue-500 focus:outline-none"
		/>
		<Search class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
	</div>

	{#if showSuggestions && searchResults.length > 0}
		<SearchSuggestions
			{searchResults}
			on:select={(event) => {
				dispatch('select', event.detail);
				showSuggestions = false;
				searchQuery = '';
			}}
		/>
	{/if}
</div>
