import { writable, get } from "svelte/store";
import { addToast } from "$lib/viewmodels/ToastViewModel";
import API from "$lib/API";
import { goto } from "$app/navigation";

export const email = writable('');
export const username = writable('');
export const password = writable('');
export const confirmPassword = writable('');
export const isLoading = writable(false);
export const errorMessage = writable('');
export const phoneNumber = writable('');
export const inviteCode = writable('');


export function handleLoginRedirect() {
    goto('/auth/login');
}

async function signup() {
    isLoading.set(true);
    errorMessage.set('');

    try {
        const response = await API.post('/auth/signup/admin', {
            email: get(email),
            username: get(username),
            password: get(password),
            confirmPassword: get(confirmPassword),
            phoneNumber: get(phoneNumber),
            inviteCode: get(inviteCode)
        });

        if (response.success) {
            addToast({
                type: 'success',
                message: 'Signup successful'
            });
            handleLoginRedirect();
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

export async function handleSignup(event) {
    event.preventDefault();
    await signup();

}