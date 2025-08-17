// Updated hierarchyUtils.js to support both wholesale and non-wholesale hierarchies

// The hierarchy chain for non-wholesale
const nonWholesaleHierarchy = [
    'ADMIN',
    'NSM', // National Sales Manager
    'RSM', // Regional Sales Manager
    'ASM', // Area Sales Manager
    'STL', // Sales Team Leader
    'DIST', // Distributor
    'DSE'  // Direct Sales Executive
];

// The hierarchy chain for wholesale
const wholesaleHierarchy = [
    'ADMIN',
    'NSM',   // National Sales Manager
    'RSM',   // Regional Sales Manager
    'ASM',   // Area Sales Manager
    'STL'    // Sales Team Lead
];

/**
 * Get direct subordinate roles based on current role and view mode
 * @param {string} role - Current role in the hierarchy
 * @param {boolean} isWholesaleView - Whether wholesale view is active
 * @returns {Array<string>} - Array of direct subordinate roles
 */
export const getDirectSubordinateRoles = (role, isWholesaleView = false) => {
    const hierarchy = isWholesaleView ? wholesaleHierarchy : nonWholesaleHierarchy;
    const currentIndex = hierarchy.indexOf(role);

    if (currentIndex === -1 || currentIndex === hierarchy.length - 1) {
        return [];
    }

    return [hierarchy[currentIndex + 1]];
};

/**
 * Check if a role is an endpoint role (DSE for non-wholesale, STL for wholesale)
 * @param {string} role - Role to check
 * @param {boolean} isWholesaleView - Whether wholesale view is active
 * @returns {boolean} - True if the role is an endpoint role
 */
export const isEndpointRole = (role, isWholesaleView = false) => {
    return (isWholesaleView && role === 'STL') || (!isWholesaleView && role === 'DSE');
};

/**
 * Get the parent role in the hierarchy
 * @param {string} role - Current role
 * @param {boolean} isWholesaleView - Whether wholesale view is active
 * @returns {string|null} - Parent role or null if no parent
 */
export const getParentRole = (role, isWholesaleView = false) => {
    const hierarchy = isWholesaleView ? wholesaleHierarchy : nonWholesaleHierarchy;
    const currentIndex = hierarchy.indexOf(role);

    if (currentIndex <= 0) {
        return null;
    }

    return hierarchy[currentIndex - 1];
};

/**
 * Get the full role name from the abbreviation
 * @param {string} roleAbbreviation - Role abbreviation
 * @returns {string} - Full role name
 */
export const getRoleFullName = (roleAbbreviation) => {
    const roleNames = {
        'NSM': 'National Sales Manager',
        'RSM': 'Regional Sales Manager',
        'ASM': 'Area Sales Manager',
        'DIST': 'Distributor',
        'DSE': 'Direct Sales Executive',
        'STL': 'Sales Team Leader',
        'Admin': 'Administrator'
    };

    return roleNames[roleAbbreviation] || roleAbbreviation;
};