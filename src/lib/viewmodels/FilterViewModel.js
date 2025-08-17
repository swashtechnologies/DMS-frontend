
import { writable } from 'svelte/store';

export const createFilterStore = (onFilterChange) => {
    const { subscribe, set, update } = writable({
        filters: {},
        activeFilters: new Set()
    });

    function debounce(func, wait) {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    }

    const debouncedFilterChange = debounce((filters) => {
        onFilterChange(filters);
    }, 300);

    return {
        subscribe,
        addFilter: (key, value, label) => update(state => {
            state.filters[key] = { value, label };
            state.activeFilters.add(key);
            debouncedFilterChange(Object.fromEntries(
                Object.entries(state.filters).map(([k, v]) => [k, v.value])
            ));
            return state;
        }),
        removeFilter: (key) => update(state => {
            delete state.filters[key];
            state.activeFilters.delete(key);
            debouncedFilterChange(Object.fromEntries(
                Object.entries(state.filters).map(([k, v]) => [k, v.value])
            ));
            return state;
        }),
        clearFilters: () => {
            set({ filters: {}, activeFilters: new Set() });
            onFilterChange({});
        },
        updateFilter: (key, value, label) => update(state => {
            if (value === null || value === '' || (Array.isArray(value) && value.length === 0)) {
                delete state.filters[key];
                state.activeFilters.delete(key);
            } else {
                state.filters[key] = { value, label };
                state.activeFilters.add(key);
            }
            debouncedFilterChange(Object.fromEntries(
                Object.entries(state.filters).map(([k, v]) => [k, v.value])
            ));
            return state;
        })
    };
};