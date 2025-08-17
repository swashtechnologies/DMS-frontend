<script>
	import { goto } from '$app/navigation';
	import createAssetUrl from '$lib/createAssetUrl.js';

	import {
		email,
		password,
		rememberMe,
		isLoading,
		errorMessage
	} from '../viewmodels/LoginViewModel.js';
	import { handleLogin, reset, handleSignupRedirect } from '../viewmodels/LoginViewModel.js';
	import { Loader2 } from 'lucide-svelte';

	const tenantName = localStorage.getItem('tenantName');
	const tenantLogo = localStorage.getItem('tenantLogo');
	console.log(tenantName)
	console.log(tenantLogo)

	const APP_NAME =
		tenantName !== '' && tenantName !== null && tenantName !== undefined
			? tenantName
			: 'Orion Nexus';
	const APP_LOGO =
		tenantLogo !== '' && tenantLogo !== null && tenantLogo !== undefined
			? createAssetUrl(tenantLogo)
			: null;

	// Reactive statements for validation
	$: isEmailValid = $email.includes('@') && $email.includes('.');
	$: isPasswordValid = $password.length >= 8;
	$: isFormValid = isEmailValid && isPasswordValid;
</script>

<div
	class="flex min-h-screen items-center justify-center bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 p-4"
>
	<!-- Decorative elements -->
	<div class="absolute inset-0 z-0">
		<div class="absolute top-0 left-0 h-full w-full overflow-hidden opacity-10">
			<div class="absolute -top-1/2 -left-1/2 h-full w-full rotate-12 bg-white/10 blur-3xl"></div>
			<div class="absolute top-1/4 right-1/4 h-96 w-96 rounded-full bg-blue-300/30 blur-3xl"></div>
			<div
				class="absolute bottom-1/4 left-1/3 h-64 w-64 rounded-full bg-indigo-400/20 blur-3xl"
			></div>
		</div>
	</div>

	<div class="z-10 w-full max-w-md">
		<div class="mb-8 text-center">
			<div
				class="mb-4 inline-flex items-center rounded-full bg-white/10 p-3 shadow-lg backdrop-blur-lg"
			>
				<div
					class="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-inner shadow-blue-700/50"
				>
					{#if APP_LOGO}
						<img src={APP_LOGO} alt="Tenant Logo" class="h-full w-full object-cover" />
					{:else}
						<span class="text-2xl font-bold text-white">ON</span>
					{/if}
				</div>
			</div>

			<h2 class="text-xl font-semibold text-white drop-shadow-md">{APP_NAME}</h2>
		</div>

		<div class="rounded-2xl border border-white/20 bg-white/95 p-8 shadow-2xl backdrop-blur-sm">
			<div class="mb-8 text-center">
				<h1 class="mb-2 text-2xl font-bold text-gray-800">Welcome Back</h1>
				<p class="text-gray-600">Sign in to your Orion Nexus account</p>
			</div>

			<form on:submit={handleLogin} class="space-y-6">
				<div>
					<label class="mb-1 block text-sm font-medium text-gray-700" for="email"
						>Email Address</label
					>
					<div class="relative">
						<input
							type="email"
							id="email"
							bind:value={$email}
							class="w-full rounded-lg border py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50"
							class:border-red-500={$email && !isEmailValid}
							class:border-gray-300={!$email || isEmailValid}
							placeholder="name@company.com"
							required
						/>
						<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 text-gray-400"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
								/>
							</svg>
						</div>
					</div>
				</div>

				<div>
					<label class="mb-1 block text-sm font-medium text-gray-700" for="password">Password</label
					>
					<div class="relative">
						<input
							type="password"
							id="password"
							bind:value={$password}
							class="w-full rounded-lg border py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50"
							class:border-red-500={$password && !isPasswordValid}
							class:border-gray-300={!$password || isPasswordValid}
							placeholder="Enter your password"
							required
						/>
						<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 text-gray-400"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
								/>
							</svg>
						</div>
					</div>
				</div>

				<div class="flex items-center justify-between">
					<label class="flex cursor-pointer items-center space-x-2">
						<input
							type="checkbox"
							bind:checked={$rememberMe}
							class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
						/>
						<span class="text-sm text-gray-600">Remember me</span>
					</label>
					<a
						href="/forgot-password"
						class="text-sm text-blue-600 transition-colors hover:text-blue-800 hover:underline"
						>Forgot password?</a
					>
				</div>

				{#if $errorMessage}
					<div class="rounded-lg border-l-4 border-red-500 bg-red-50 p-4 text-sm text-red-700">
						{$errorMessage}
					</div>
				{/if}

				<button
					type="submit"
					disabled={!isFormValid || $isLoading}
					class="flex w-full items-center justify-center space-x-2 rounded-lg px-4 py-3 font-medium text-white shadow-md transition-all duration-200"
					class:bg-gradient-to-r={isFormValid && !$isLoading}
					class:from-blue-600={isFormValid && !$isLoading}
					class:to-indigo-600={isFormValid && !$isLoading}
					class:hover:from-blue-700={isFormValid && !$isLoading}
					class:hover:to-indigo-700={isFormValid && !$isLoading}
					class:hover:shadow-lg={isFormValid && !$isLoading}
					class:cursor-not-allowed={!isFormValid || $isLoading}
					class:bg-blue-400={!isFormValid || $isLoading}
				>
					{#if $isLoading}
						<Loader2 class="animate-spin" size={20} />
						<span>Signing in...</span>
					{:else}
						<span>Sign In</span>
					{/if}
				</button>
			</form>
		</div>

		<div class="mt-8 text-center">
			<p class="text-sm text-white">
				Don't have an account (Admin Only)?
				<a
					href="#"
					on:click={handleSignupRedirect}
					class="font-medium text-blue-200 transition-colors hover:text-white hover:underline"
					>Create one now</a
				>
			</p>
		</div>
	</div>
</div>
