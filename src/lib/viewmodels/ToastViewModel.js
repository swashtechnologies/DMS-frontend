import { writable } from 'svelte/store';

const toasts = writable([]);

export const addToast = ({ message, type = 'info', duration = 5000 }) => {
    const id = Date.now();
    toasts.update((all) => [...all, { id, message, type, duration }]);

    // Automatically remove the toast after the specified duration
    setTimeout(() => removeToast(id), duration);
};

export const removeToast = (id) => {
    toasts.update((all) => all.filter((toast) => toast.id !== id));
};

export default toasts;
