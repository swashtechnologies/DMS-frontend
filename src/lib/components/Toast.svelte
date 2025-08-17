<script>
	import { fade, fly } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	import { AlertCircle, CheckCircle, XCircle, Info, X } from 'lucide-svelte';

	export let id;
	export let message = '';
	export let type = 'info'; // 'success', 'error', 'warning', 'info'
	export let duration = 5000;
	export let onRemove;

	let progressWidth = 100;
	let intervalId;
	let isPaused = false;

	const TOAST_TYPES = {
		success: {
			icon: CheckCircle,
			className: 'bg-gradient-to-r from-green-500 to-green-600 text-white',
			progressBarClass: 'bg-green-300'
		},
		error: {
			icon: XCircle,
			className: 'bg-gradient-to-r from-red-500 to-red-600 text-white',
			progressBarClass: 'bg-red-300'
		},
		warning: {
			icon: AlertCircle,
			className: 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white',
			progressBarClass: 'bg-yellow-300'
		},
		info: {
			icon: Info,
			className: 'bg-gradient-to-r from-blue-500 to-blue-600 text-white',
			progressBarClass: 'bg-blue-300'
		}
	};

	$: Icon = TOAST_TYPES[type]?.icon || Info;
	$: toastClass = TOAST_TYPES[type]?.className || TOAST_TYPES.info.className;
	$: progressBarClass = TOAST_TYPES[type]?.progressBarClass || TOAST_TYPES.info.progressBarClass;

	function startTimer() {
		const startTime = Date.now();
		const endTime = startTime + duration;

		intervalId = setInterval(() => {
			if (!isPaused) {
				const now = Date.now();
				const remaining = endTime - now;
				const newProgress = (remaining / duration) * 100;

				if (newProgress <= 0) {
					clearInterval(intervalId);
					onRemove(id);
				} else {
					progressWidth = newProgress;
				}
			}
		}, 10);
	}

	function handleMouseEnter() {
		isPaused = true;
	}

	function handleMouseLeave() {
		isPaused = false;
	}

	function handleDismiss() {
		clearInterval(intervalId);
		onRemove(id);
	}

	$: {
		if (duration > 0) {
			startTimer();
		}
	}
</script>

<div
	class="relative flex w-96 transform items-center overflow-hidden rounded-lg shadow-lg transition-all duration-500 ease-in-out hover:scale-105"
	on:mouseenter={handleMouseEnter}
	on:mouseleave={handleMouseLeave}
	role="alert"
	in:fly={{ y: 20, duration: 300, easing: quintOut }}
	out:fade={{ duration: 200 }}
>
	<div class="flex w-full items-center p-4 {toastClass}">
		<div class="mr-4 flex-shrink-0">
			<svelte:component this={Icon} class="h-5 w-5" />
		</div>
		<div class="flex-grow pr-4">
			<p class="text-sm font-medium">{message}</p>
		</div>
		<button
			on:click={handleDismiss}
			class="hover:bg-opacity-20 flex-shrink-0 rounded-full p-1 transition-colors duration-200 hover:bg-white"
		>
			<X class="h-4 w-4" />
		</button>
	</div>

	<!-- Progress bar -->
	{#if duration > 0}
		<div
			class="absolute bottom-0 left-0 h-1 transition-all duration-75 ease-linear {progressBarClass}"
			style="width: {progressWidth}%"
		/>
	{/if}
</div>
