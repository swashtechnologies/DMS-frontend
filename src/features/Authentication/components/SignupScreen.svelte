<script>
	import { goto } from '$app/navigation';
	import {
		email,
		password,
		confirmPassword,
		username,
		phoneNumber,
		inviteCode,
		isLoading,
		errorMessage
	} from '../viewmodels/SignupViewModel.js';
	import { handleLoginRedirect, handleSignup } from '../viewmodels/SignupViewModel.js';
	import { Loader2 } from 'lucide-svelte';

	// Form validation
	$: isUsernameValid = $username.length >= 3;
	$: isEmailValid = $email.includes('@') && $email.includes('.');
	$: isPasswordValid = $password.length >= 8;
	$: isPasswordMatch = $password === $confirmPassword;
	$: isPhoneValid = /^\+?[\d\s-]{10,}$/.test($phoneNumber);
	$: isInviteCodeValid = $inviteCode.length === 8;
	$: isFormValid =
		isUsernameValid &&
		isEmailValid &&
		isPasswordValid &&
		isPasswordMatch &&
		isPhoneValid &&
		isInviteCodeValid;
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

	<div class="z-10 w-full max-w-2xl">
		<div class="mb-8 text-center">
			<div class="mb-4 inline-flex rounded-full bg-white/10 p-3 shadow-lg backdrop-blur-lg">
				<div
					class="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-inner shadow-blue-700/50"
				>
					<span class="text-2xl font-bold text-white">ON</span>
				</div>
			</div>
			<h2 class="text-xl font-semibold text-white drop-shadow-md">Orion Nexus Admin Portal</h2>
		</div>

		<div class="rounded-2xl border border-white/20 bg-white/95 p-8 shadow-2xl backdrop-blur-sm">
			<div class="mb-8 text-center">
				<h1 class="mb-2 text-2xl font-bold text-gray-800">Create Admin Account</h1>
				<p class="text-gray-600">Sign up with your admin invite code</p>
			</div>

			<form on:submit={handleSignup} class="space-y-6">
				<div class="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
					<!-- Username Field -->
					<div class="relative">
						<label class="mb-1 block text-sm font-medium text-gray-700" for="username">
							Username
							{#if $username && !isUsernameValid}
								<span class="absolute right-0 text-xs text-red-500">Min. 3 characters</span>
							{/if}
						</label>
						<div class="relative">
							<input
								type="text"
								id="username"
								bind:value={$username}
								class="w-full rounded-lg border py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50"
								class:border-red-500={$username && !isUsernameValid}
								class:border-gray-300={!$username || isUsernameValid}
								placeholder="Enter your username"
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
										d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
									/>
								</svg>
							</div>
						</div>
					</div>

					<!-- Email Field -->
					<div class="relative">
						<label class="mb-1 block text-sm font-medium text-gray-700" for="email">
							Email Address
							{#if $email && !isEmailValid}
								<span class="absolute right-0 text-xs text-red-500">Invalid email</span>
							{/if}
						</label>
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

					<!-- Phone Number Field -->
					<div class="relative">
						<label class="mb-1 block text-sm font-medium text-gray-700" for="phone">
							Phone Number
							{#if $phoneNumber && !isPhoneValid}
								<span class="absolute right-0 text-xs text-red-500">Invalid number</span>
							{/if}
						</label>
						<div class="relative">
							<input
								type="tel"
								id="phone"
								bind:value={$phoneNumber}
								class="w-full rounded-lg border py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50"
								class:border-red-500={$phoneNumber && !isPhoneValid}
								class:border-gray-300={!$phoneNumber || isPhoneValid}
								placeholder="+1 (555) 000-0000"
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
										d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
									/>
								</svg>
							</div>
						</div>
					</div>

					<!-- Invite Code Field -->
					<div class="relative">
						<label class="mb-1 block text-sm font-medium text-gray-700" for="invite">
							Admin Invite Code
							{#if $inviteCode && !isInviteCodeValid}
								<span class="absolute right-0 text-xs text-red-500">8 digits required</span>
							{/if}
						</label>
						<div class="relative">
							<input
								type="text"
								id="invite"
								bind:value={$inviteCode}
								class="w-full rounded-lg border py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50"
								class:border-red-500={$inviteCode && !isInviteCodeValid}
								class:border-gray-300={!$inviteCode || isInviteCodeValid}
								placeholder="Enter 8-digit code"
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
										d="M7 11.5V14m0-2.5v-6a2.5 2.5 0 015 0v6a2.5 2.5 0 01-5 0z"
									/>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M2 9h5M2 12h5M2 15h5M9 15h5M9 12h5M9 9h5"
									/>
								</svg>
							</div>
						</div>
					</div>

					<!-- Password Field -->
					<div class="relative">
						<label class="mb-1 block text-sm font-medium text-gray-700" for="password">
							Password
							{#if $password && !isPasswordValid}
								<span class="absolute right-0 text-xs text-red-500">Min. 8 characters</span>
							{/if}
						</label>
						<div class="relative">
							<input
								type="password"
								id="password"
								bind:value={$password}
								class="w-full rounded-lg border py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50"
								class:border-red-500={$password && !isPasswordValid}
								class:border-gray-300={!$password || isPasswordValid}
								placeholder="Enter password"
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

					<!-- Confirm Password Field -->
					<div class="relative">
						<label class="mb-1 block text-sm font-medium text-gray-700" for="confirm-password">
							Confirm Password
							{#if $confirmPassword && !isPasswordMatch}
								<span class="absolute right-0 text-xs text-red-500">Passwords don't match</span>
							{/if}
						</label>
						<div class="relative">
							<input
								type="password"
								id="confirm-password"
								bind:value={$confirmPassword}
								class="w-full rounded-lg border py-3 pr-4 pl-10 shadow-sm transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50"
								class:border-red-500={$confirmPassword && !isPasswordMatch}
								class:border-gray-300={!$confirmPassword || isPasswordMatch}
								placeholder="Confirm password"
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
										d="M5 13l4 4L19 7"
									/>
								</svg>
							</div>
						</div>
					</div>
				</div>

				{#if $errorMessage}
					<div class="mt-6 rounded-lg border-l-4 border-red-500 bg-red-50 p-4 text-sm text-red-700">
						{$errorMessage}
					</div>
				{/if}

				<button
					type="submit"
					disabled={!isFormValid || $isLoading}
					class="mt-6 flex w-full items-center justify-center space-x-2 rounded-lg px-4 py-3 font-medium text-white shadow-md transition-all duration-200"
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
						<span>Creating account...</span>
					{:else}
						<span>Create Admin Account</span>
					{/if}
				</button>
			</form>
		</div>

		<div class="mt-8 text-center">
			<p class="text-sm text-white">
				Already have an account?
				<a
					href="#"
					on:click={handleLoginRedirect}
					class="font-medium text-blue-200 transition-colors hover:text-white hover:underline"
					>Sign in instead</a
				>
			</p>
		</div>
	</div>
</div>
