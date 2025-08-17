<!-- NepaliDatePicker.svelte -->
<script>
	import { onMount, createEventDispatcher } from 'svelte';
	import NepaliDateConverter from './NepaliDateConverter';
	import { Calendar, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-svelte';

	const dispatch = createEventDispatcher();
	const nepaliDateConverter = new NepaliDateConverter();

	// -------------------- Props --------------------
	export let value = null; // AD date for binding (Date object or null)
	export let placeholder = 'Select Date';
	export let theme = 'blue';
	export let disabled = false;
	export let showCalendarIcon = true;

	// -------------------- Internal State --------------------
	// Calendar UI state
	let showCalendar = false;
	let currentBsYear = 2081; // Default, will be updated in initialization
	let currentBsMonth = 0; // 0-indexed month (Baisakh = 0)
	let currentCalendarDays = [];
	let yearSelectOpen = false;
	let monthSelectOpen = false;
	
	// Selected date state
	let selectedBsYear = null;
	let selectedBsMonth = null; // 1-indexed for consistency with converter
	let selectedBsDay = null;
	let selectedAdDate = null; // Date object for the selected date
	let inputValue = ''; // Displayed BS date string
	
	// Today's date info
	let todayNepaliDate = null; // Format: { year: number, month: number (1-12), day: number }

	// -------------------- Constants --------------------
	const CALENDAR_DATA = {
		bsDays: ['आइत', 'सोम', 'मंगल', 'बुध', 'बिही', 'शुक्र', 'शनि'], // Weekday names
		nepaliNumbers: ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'],
		minBsYear: 1970,
		maxBsYear: 2100
	};

	const THEMES = {
		blue: {
			primary: 'text-blue-500',
			hover: 'hover:bg-blue-500 hover:text-white',
			todayBg: 'bg-blue-50',
			selected: 'bg-blue-500 text-white',
			border: 'border-blue-500'
		},
		red: {
			primary: 'text-red-500',
			hover: 'hover:bg-red-500 hover:text-white',
			todayBg: 'bg-red-50',
			selected: 'bg-red-500 text-white',
			border: 'border-red-500'
		},
		green: {
			primary: 'text-green-500',
			hover: 'hover:bg-green-500 hover:text-white',
			todayBg: 'bg-green-50',
			selected: 'bg-green-500 text-white',
			border: 'border-green-500'
		},
		purple: {
			primary: 'text-purple-500',
			hover: 'hover:bg-purple-500 hover:text-white',
			todayBg: 'bg-purple-50',
			selected: 'bg-purple-500 text-white',
			border: 'border-purple-500'
		}
	};
	const themeClasses = THEMES[theme] || THEMES.blue;

	// -------------------- Helper Functions --------------------
	function toNepaliDigit(num) {
		if (num === null || num === undefined) return '';
		const numStr = num.toString();
		let result = '';
		for (let i = 0; i < numStr.length; i++) {
			const digit = parseInt(numStr[i]);
			if (!isNaN(digit) && digit >= 0 && digit <= 9) {
				result += CALENDAR_DATA.nepaliNumbers[digit];
			} else {
				result += numStr[i]; // Keep non-digits as they are
			}
		}
		return result;
	}

	function getNepaliMonthName(monthIndex) {
		// Get month name using the converter (monthIndex is 0-based)
		return nepaliDateConverter.getBsMonthName(monthIndex + 1, 'ne');
	}

	function getCurrentNepaliDate() {
		const today = new Date();
		// Convert AD to BS using the converter
		const bsDate = nepaliDateConverter.adToBs(
			today.getFullYear(),
			today.getMonth() + 1,
			today.getDate()
		);
		
		// Ensure bsDay is parsed correctly if it includes ' गते'
		const dayPart =
			typeof bsDate.bsDay === 'string' ? parseInt(bsDate.bsDay.split(' ')[0], 10) : bsDate.bsDay;
		
		return { year: bsDate.bsYear, month: bsDate.bsMonth, day: dayPart };
	}

	function getDaysInBsMonth(year, month) {
		// month is 0-indexed here, converter expects 1-indexed
		try {
			return nepaliDateConverter.getDaysInBsMonth(year, month + 1);
		} catch (error) {
			console.error(`Error getting days for ${year}-${month + 1}:`, error);
			return 30; // Fallback
		}
	}

	function formatBsDate(year, month, day) {
		// month is expected to be 0-indexed here
		if (!year || !month || !day) return '';
		return `${toNepaliDigit(day)} ${getNepaliMonthName(month)} ${toNepaliDigit(year)}`;
	}

	// -------------------- Date Conversion Functions --------------------
	function bsToAdDate(bsYear, bsMonth, bsDay) {
		// bsMonth is expected to be 1-indexed here (consistent with converter)
		if (!bsYear || !bsMonth || !bsDay) return null;
		
		try {
			const adDate = nepaliDateConverter.bsToAd(bsYear, bsMonth, bsDay);
			return new Date(adDate.adYear, adDate.adMonth - 1, adDate.adDay);
		} catch (error) {
			console.error(`Error converting BS to AD date:`, error);
			return null;
		}
	}

	function adDateToBs(adDate) {
		if (!adDate) return { year: null, month: null, day: null };
		
		try {
			const bsDate = nepaliDateConverter.adToBs(
				adDate.getFullYear(),
				adDate.getMonth() + 1,
				adDate.getDate()
			);
			
			// Ensure bsDay is parsed correctly if it includes ' गते'
			const dayPart =
				typeof bsDate.bsDay === 'string' ? parseInt(bsDate.bsDay.split(' ')[0], 10) : bsDate.bsDay;
			
			return { year: bsDate.bsYear, month: bsDate.bsMonth, day: dayPart };
		} catch (error) {
			console.error(`Error converting AD to BS date:`, error);
			return { year: null, month: null, day: null };
		}
	}

	// -------------------- Calendar Generation --------------------
	function generateCalendarDays(year, month) {
		// month is 0-indexed
		const totalDays = getDaysInBsMonth(year, month);
		const calendarDays = [];

		// Calculate the first day of the week for the BS month
		let firstDayOfMonth = 0; // Default to Sunday
		try {
			// Use bsToAd to find the corresponding AD date for the 1st BS day
			const adDateResult = nepaliDateConverter.bsToAd(year, month + 1, 1);
			// Create an AD Date object (month is 0-indexed for Date constructor)
			const firstDayOfMonthDate = new Date(
				adDateResult.adYear,
				adDateResult.adMonth - 1,
				adDateResult.adDay
			);
			firstDayOfMonth = firstDayOfMonthDate.getDay(); // 0 = Sunday, 6 = Saturday
		} catch (error) {
			console.error(`Error calculating first day for ${year}-${month + 1}:`, error);
		}

		// Add empty cells for days before the first day
		for (let i = 0; i < firstDayOfMonth; i++) {
			calendarDays.push({ day: null, type: 'empty' });
		}

		// Add the days of the month
		for (let day = 1; day <= totalDays; day++) {
			const isToday =
				todayNepaliDate &&
				todayNepaliDate.year === year &&
				todayNepaliDate.month === month + 1 && // Compare with 1-indexed month
				todayNepaliDate.day === day;

			// Check if this day is the selected day
			const isSelected =
				selectedBsYear === year && selectedBsMonth === month + 1 && selectedBsDay === day;

			calendarDays.push({
				day,
				type: 'current',
				isSelected,
				isToday
			});
		}

		return calendarDays;
	}

	// -------------------- User Interaction Handlers --------------------
	function toggleCalendar() {
		if (disabled) return;
		showCalendar = !showCalendar;

		if (showCalendar && (!currentCalendarDays.length || !selectedBsYear)) {
			// Ensure calendar is initialized when opened
			initializeCalendarView();
		}
	}

	function changeMonth(change) {
		let newMonth = currentBsMonth + change; // 0-indexed
		let newYear = currentBsYear;

		if (newMonth < 0) {
			newMonth = 11;
			newYear -= 1;
		} else if (newMonth > 11) {
			newMonth = 0;
			newYear += 1;
		}

		if (newYear >= CALENDAR_DATA.minBsYear && newYear <= CALENDAR_DATA.maxBsYear) {
			currentBsMonth = newMonth;
			currentBsYear = newYear;
			currentCalendarDays = generateCalendarDays(currentBsYear, currentBsMonth);
		}
	}

	function selectDate(day) {
		if (day.day === null || disabled) return;

		// Update internal selected state (store 1-based month)
		selectedBsYear = currentBsYear;
		selectedBsMonth = currentBsMonth + 1; // Convert to 1-indexed for consistency
		selectedBsDay = day.day;

		// Update the input display
		inputValue = formatBsDate(selectedBsYear, currentBsMonth, selectedBsDay);

		// Convert to AD Date for binding
		selectedAdDate = bsToAdDate(selectedBsYear, selectedBsMonth, selectedBsDay);
		
		// Update the bind:value
		value = selectedAdDate;

		// Regenerate calendar to show selection highlight
		currentCalendarDays = generateCalendarDays(currentBsYear, currentBsMonth);

		// Close calendar
		showCalendar = false;

		// Emit selected date event with all formats
		dispatch('dateSelect', {
			bs: {
				year: selectedBsYear,
				month: selectedBsMonth,
				day: selectedBsDay
			},
			ad: {
				date: selectedAdDate,
				year: selectedAdDate?.getFullYear(),
				month: selectedAdDate?.getMonth() + 1,
				day: selectedAdDate?.getDate()
			},
			formatted: inputValue
		});
	}

	function selectYear(year) {
		if (year >= CALENDAR_DATA.minBsYear && year <= CALENDAR_DATA.maxBsYear) {
			currentBsYear = year;
			yearSelectOpen = false;
			monthSelectOpen = false; // Close month dropdown too
			currentCalendarDays = generateCalendarDays(currentBsYear, currentBsMonth);
		}
	}

	function selectBsMonth(monthIndex) {
		// monthIndex is 0-based
		currentBsMonth = monthIndex;
		monthSelectOpen = false;
		yearSelectOpen = false; // Close year dropdown too
		currentCalendarDays = generateCalendarDays(currentBsYear, currentBsMonth);
	}

	function selectToday() {
		if (todayNepaliDate && !disabled) {
			currentBsYear = todayNepaliDate.year;
			currentBsMonth = todayNepaliDate.month - 1; // Convert to 0-indexed for view

			// Select the date
			selectDate({ day: todayNepaliDate.day, type: 'current' });
		}
	}

	function handleClickOutside(event) {
		if (
			showCalendar &&
			typeof document !== 'undefined' &&
			!event.target.closest('.nepali-date-picker-container')
		) {
			showCalendar = false;
			yearSelectOpen = false;
			monthSelectOpen = false;
		}
	}

	function getYearRange() {
		const years = [];
		for (let y = CALENDAR_DATA.minBsYear; y <= CALENDAR_DATA.maxBsYear; y++) {
			years.push(y);
		}
		return years;
	}

	// -------------------- Initialization --------------------
	function initializeCalendarView() {
		todayNepaliDate = getCurrentNepaliDate();

		// If there's a bound value (AD date), use it for initialization
		if (value instanceof Date) {
			const bsDate = adDateToBs(value);
			selectedBsYear = bsDate.year;
			selectedBsMonth = bsDate.month; // 1-indexed
			selectedBsDay = bsDate.day;
			selectedAdDate = value;

			// Update view
			currentBsYear = selectedBsYear;
			currentBsMonth = selectedBsMonth - 1; // 0-indexed for view
			inputValue = formatBsDate(selectedBsYear, currentBsMonth, selectedBsDay);
		} else if (todayNepaliDate) {
			// Default to today's view if no date is bound
			currentBsYear = todayNepaliDate.year;
			currentBsMonth = todayNepaliDate.month - 1; // 0-indexed for view
			// Keep selected values null initially
			selectedBsYear = null;
			selectedBsMonth = null;
			selectedBsDay = null;
			selectedAdDate = null;
			inputValue = '';
		} else {
			// Fallback if today's date couldn't be determined
			console.error('Could not determine current Nepali date.');
			currentBsYear = CALENDAR_DATA.minBsYear;
			currentBsMonth = 0;
		}

		currentCalendarDays = generateCalendarDays(currentBsYear, currentBsMonth);
	}

	// -------------------- Lifecycle & Reactivity --------------------
	onMount(() => {
		initializeCalendarView();
		
		// Add click outside listener
		document.addEventListener('click', handleClickOutside, true);
		
		return () => {
			document.removeEventListener('click', handleClickOutside, true);
		};
	});

	// Watch for external value changes
	$: if (value instanceof Date) {
		const newBsDate = adDateToBs(value);
		
		// Only update if truly different to avoid loops
		if (
			newBsDate.year !== selectedBsYear ||
			newBsDate.month !== selectedBsMonth ||
			newBsDate.day !== selectedBsDay
		) {
			selectedBsYear = newBsDate.year;
			selectedBsMonth = newBsDate.month; // 1-indexed
			selectedBsDay = newBsDate.day;
			selectedAdDate = value;
			
			// Update view if date was changed externally
			currentBsYear = selectedBsYear;
			currentBsMonth = selectedBsMonth - 1; // 0-indexed for view
			inputValue = formatBsDate(selectedBsYear, currentBsMonth, selectedBsDay);
			
			// Regenerate calendar if it's open
			if (showCalendar) {
				currentCalendarDays = generateCalendarDays(currentBsYear, currentBsMonth);
			}
		}
	} else if (value === null && selectedAdDate !== null) {
		// Clear selection if value is explicitly set to null
		selectedBsYear = null;
		selectedBsMonth = null;
		selectedBsDay = null;
		selectedAdDate = null;
		inputValue = '';
		
		// Regenerate calendar if it's open
		if (showCalendar) {
			currentCalendarDays = generateCalendarDays(currentBsYear, currentBsMonth);
		}
	}
</script>

<div
	class="nepali-date-picker-container z-50 relative w-full max-w-xs"
	class:opacity-60={disabled}
	class:cursor-not-allowed={disabled}
>
	<div class="relative flex items-center">
		<input
			type="text"
			class="focus:ring-opacity-50 w-full rounded-md border px-4 py-2 focus:ring-2 focus:outline-none {themeClasses.primary} focus:ring-blue-500"
			{placeholder}
			bind:value={inputValue}
			readonly
			{disabled}
			on:click={toggleCalendar}
		/>
		{#if showCalendarIcon}
			<button
				type="button"
				class="absolute right-2 flex cursor-pointer items-center justify-center border-none bg-transparent text-gray-500"
				on:click={toggleCalendar}
				{disabled}
				aria-label="Toggle calendar"
			>
				<Calendar size={18} />
			</button>
		{/if}
	</div>

	{#if showCalendar}
		
		<div
			class="absolute top-full z-50 mt-1 w-full max-w-xs rounded-lg border border-gray-200 bg-white shadow-lg"
			role="dialog"
			aria-modal="true"
			aria-label="Nepali Date Picker"
		>
			<!-- Calendar Header -->
			<div class="border-b border-gray-100 p-3">
				<div class="flex items-center justify-between">
					<button
						type="button"
						on:click={() => changeMonth(-1)}
						class="flex items-center justify-center rounded-md p-1 hover:bg-gray-100"
						aria-label="Previous month"
					>
						<ChevronLeft size={18} />
					</button>

					<div class="flex items-center gap-2">
						<!-- Month Dropdown -->
						<div class="relative">
							<button
								type="button"
								on:click={() => {
									monthSelectOpen = !monthSelectOpen;
									yearSelectOpen = false;
								}}
								class="flex items-center gap-1 rounded-md px-2 py-1 font-medium hover:bg-gray-100"
								aria-haspopup="true"
								aria-expanded={monthSelectOpen}
							>
								{getNepaliMonthName(currentBsMonth)}
								<ChevronDown size={14} class={monthSelectOpen ? 'rotate-180' : ''} />
							</button>
							{#if monthSelectOpen}
								<div
									class="absolute top-full left-1/2 z-[51] mt-1 max-h-48 w-max -translate-x-1/2 transform overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg"
									role="listbox"
									aria-label="Select month"
								>
									{#each Array(12).fill(0) as _, index (index)}
										<div
											class="cursor-pointer px-3 py-2 text-center whitespace-nowrap hover:bg-gray-100 {index ===
											currentBsMonth
												? themeClasses.selected + ' text-white'
												: ''}"
											on:click={() => selectBsMonth(index)}
											role="option"
											aria-selected={index === currentBsMonth}
										>
											{getNepaliMonthName(index)}
										</div>
									{/each}
								</div>
							{/if}
						</div>

						<!-- Year Dropdown -->
						<div class="relative">
							<button
								type="button"
								on:click={() => {
									yearSelectOpen = !yearSelectOpen;
									monthSelectOpen = false;
								}}
								class="flex items-center gap-1 rounded-md px-2 py-1 font-medium hover:bg-gray-100"
								aria-haspopup="true"
								aria-expanded={yearSelectOpen}
							>
								{toNepaliDigit(currentBsYear)}
								<ChevronDown size={14} class={yearSelectOpen ? 'rotate-180' : ''} />
							</button>
							{#if yearSelectOpen}
								<div
									class="absolute top-full left-1/2 z-[51] mt-1 max-h-48 -translate-x-1/2 transform overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg"
									role="listbox"
									aria-label="Select year"
								>
									{#each getYearRange() as year (year)}
										<div
											class="cursor-pointer px-3 py-2 text-center hover:bg-gray-100 {year ===
											currentBsYear
												? themeClasses.selected + ' text-white'
												: ''}"
											on:click={() => selectYear(year)}
											role="option"
											aria-selected={year === currentBsYear}
										>
											{toNepaliDigit(year)}
										</div>
									{/each}
								</div>
							{/if}
						</div>
					</div>

					<button
						type="button"
						on:click={() => changeMonth(1)}
						class="flex items-center justify-center rounded-md p-1 hover:bg-gray-100"
						aria-label="Next month"
					>
						<ChevronRight size={18} />
					</button>
				</div>
			</div>

			<!-- Calendar Grid -->
			<div class="p-2">
				<!-- Day headers -->
				<div class="mb-1 grid grid-cols-7" role="rowheader">
					{#each CALENDAR_DATA.bsDays as dayName}
						<div class="py-1 text-center text-xs font-medium text-gray-500">{dayName}</div>
					{/each}
				</div>

				<!-- Calendar days -->
				<div class="grid grid-cols-7 gap-1" role="grid">
					{#each currentCalendarDays as day (day.day ? `${currentBsYear}-${currentBsMonth}-${day.day}` : Math.random())}
						<button
							type="button"
							class="flex h-8 w-8 items-center justify-center rounded-md text-sm transition-colors duration-100 ease-in-out
							{day.type === 'empty' ? 'cursor-default opacity-0' : 'cursor-pointer hover:bg-gray-100'}
							{day.isSelected ? themeClasses.selected + ' hover:!bg-opacity-90 text-white' : ''}
							{day.isToday && !day.isSelected
								? `${themeClasses.todayBg} ${themeClasses.primary} font-semibold`
								: ''}
                            {!day.isSelected && !day.isToday ? 'text-gray-700' : ''}"
							on:click={() => selectDate(day)}
							disabled={day.type === 'empty'}
							aria-label={day.day
								? `${getNepaliMonthName(currentBsMonth)} ${toNepaliDigit(day.day)}, ${toNepaliDigit(currentBsYear)}`
								: 'Empty date cell'}
							role="gridcell"
							aria-selected={day.isSelected}
						>
							{#if day.day !== null}
								{toNepaliDigit(day.day)}
							{/if}
						</button>
					{/each}
				</div>
			</div>

			<!-- Calendar Footer -->
			<div class="flex justify-end border-t border-gray-100 px-3 py-2">
				<button
					type="button"
					class="rounded-md px-3 py-1 text-sm font-medium {themeClasses.primary} border {themeClasses.border} hover:bg-opacity-10 hover:bg-current"
					on:click={selectToday}
					disabled={!todayNepaliDate}
				>
					आज
				</button>
			</div>
		</div>
	{/if}
</div>