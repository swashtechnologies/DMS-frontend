import { writable } from 'svelte/store';
import { get } from 'svelte/store';
import API from '$lib/API';
import { addToast } from '$lib/viewmodels/ToastViewModel';
import { goto } from '$app/navigation';
export const email = writable('');
export const password = writable('');
export const rememberMe = writable(true);
export const isLoading = writable(false);
export const errorMessage = writable('');




export function reset() {
    email.set('');
    password.set('');
    rememberMe.set(true);
    isLoading.set(false);
    errorMessage.set('');
}

export async function login() {

    try {
        const response = await API.post('/auth/login', {
            email: get(email),
            password: get(password),
        })

        if (response.success) {

            addToast({
                type: 'success',
                message: 'Login successful'
            });
            localStorage.setItem('token', response.token);
            goto('/');
        }
        else {
            errorMessage.set(response.message);
        }
    }
    catch (error) {
        errorMessage.set(error.message);

    }
    finally {
        isLoading.set(false);
    }

}

export function handleSignupRedirect() {
    goto('/auth/signup');
}

export async function handleLogin(event) {
    event.preventDefault();
    await login();

}