import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit({
		compilerOptions: {
			compatibility: {
				componentApi: '4' // 👈 This enables compatibility with older components
			}
		}
	}), tailwindcss()],

});
