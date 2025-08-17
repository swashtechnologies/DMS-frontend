import { isArray } from "class-validator";
/**
 * Ensures a value is an array
 * @param {any} value - The value to check
 * @returns {Array} - The value as an array
 */
function ensureArray(value) {
    if (!value) return [];
    return isArray(value) ? value : [value];
}

/**
 * Validates required fields in user data
 * @param {Object} userData - The user data to validate
 * @param {Array<string>} requiredFields - The required fields
 * @throws {Error} - If any required field is missing
 */
function validateRequiredFields(userData, requiredFields) {
    for (const field of requiredFields) {
        if (!userData[field]) {
            throw new Error(`${field} is required`);
        }
    }
}

/**
 * Validates that passwords match
 * @param {string} password - The password
 * @param {string} confirmPassword - The confirmation password
 * @throws {Error} - If passwords don't match
 */
function validatePasswordMatch(password, confirmPassword) {
    if ((password || confirmPassword) && password !== confirmPassword) {
        throw new Error('Passwords do not match');
    }
}


export { ensureArray, validateRequiredFields, validatePasswordMatch };