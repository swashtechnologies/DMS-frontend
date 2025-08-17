import API from "$lib/API";

/*

export const fetchWithCache = async (key, url, queryData = {}, expiryMinutes = 1) => {
    const cachedData = localStorage.getItem(key);

    // Check if cached data exists and is still valid
    if (cachedData) {
        try {
            const { data, expiryTime } = JSON.parse(cachedData);
            if (new Date().getTime() < expiryTime) {
                console.log("Serving from cache:", key);
                return data; // Return cached data if it hasn't expired
            }
        } catch (error) {
            console.error("Error parsing cached data:", error);
            localStorage.removeItem(key); // Remove invalid cache
        }
    }

    // Fetch fresh data from API
    console.log("Fetching fresh data from API:", url);
    let response;

    try {
        response = Object.keys(queryData).length === 0 ? await API.get(url) : await API.get(url, queryData);
    } catch (error) {
        console.error("API request failed:", error);
        throw new Error("Failed to fetch data from API");
    }

    console.log("Fetch response:", response);

    if (!response.success) {
        throw new Error(response.message || "API request unsuccessful");
    }

    const data = response.data; // Use response directly

    // Cache the new response with a default 1-minute expiration
    const expiryTime = new Date().getTime() + expiryMinutes * 60 * 1000;
    localStorage.setItem(key, JSON.stringify({ data, expiryTime }));

    return data;
};

*/



export const fetchWithCache = async (cacheKey, endpoint, params, cacheTimeMinutes = 1) => {
    try {
        const response = await API.get(endpoint, params);

        if (!response.success) {
            console.log(response)
            throw new Error(`API request failed with status ${response.status}`);
        }

        const data = await response.data;

        // Skip all caching
        return data;
    } catch (error) {
        console.error('API fetch error:', error);
        throw error;
    }
};





export const clearOldCache = () => {
    Object.keys(localStorage).forEach((key) => {
        try {
            const cachedItem = localStorage.getItem(key);
            if (!cachedItem) return; // Skip if no value

            const parsedItem = JSON.parse(cachedItem);
            if (!parsedItem.expiryTime) return; // Skip if no expiryTime

            if (new Date().getTime() > parsedItem.expiryTime) {
                localStorage.removeItem(key);
                console.log(`Cache expired & cleared: ${key}`);
            }
        } catch (error) {
            console.warn(`Skipping non-JSON cache item: ${key}`, error);
        }
    });
};



export const createSalesTrendKey = (tenantId, userId, period) => {
    return `sales-trend-${tenantId}-${userId}-${period}`
}

export const createOrderStatisticsKey = (tenantId, userId, period) => {
    return `order-statistics-${tenantId}-${userId}-${period}`
}

export const createTopSellingProductsKey = (tenantId, userId, period) => {
    return `top-selling-products-${tenantId}-${userId}-${period}`
}

export const createHighValueOutletsKey = (tenantId, userId, period) => {
    return `high-value-outlets-${tenantId}-${userId}-${period}`
}

export const createSalesTargetAchievementKey = (tenantId, userId, period) => {
    return `sales-target-achievement-${tenantId}-${userId}-${period}`
}

export const createCallageStatisticsKey = (tenantId, userId, period) => {
    return `callage-statistics-${tenantId}-${userId}-${period}`
}

export const createFastAndSlowMovingProductsKey = (tenantId, userId, period) => {
    return `fast-slow-moving-products-${tenantId}-${userId}-${period}`
}

export const createSubordinatesKey = (tenantId, userId) => {
    return `subordinates-${tenantId}-${userId}`
}