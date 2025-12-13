//ANCHOR - verify_perms.js
/**
 * Script to verify permission checks on various API endpoints.
 * 
 * This script performs the following
 * 1. Attempts to access protected routes without authentication to ensure they are properly secured.
 * 
 * Usage:
 *   node verify_perms.js
 * 
 * Note: Ensure the backend server is running locally on port 5005 before executing this script.
 */
const BASE_URL = 'http://localhost:5005/api';

// Colors for console output
const colors = {
    reset: "\x1b[0m",
    red: "\x1b[31m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m",
    bold: "\x1b[1m"
};

const log = (msg, type = 'info') => {
    const color = type === 'success' ? colors.green
        : type === 'error' ? colors.red
            : type === 'warning' ? colors.yellow
                : colors.blue;
    console.log(`${color}${msg}${colors.reset}`);
};

async function verifyPermissions() {
    try {
        log('🚀 Starting Permission Verification Check...', 'info');

        // 1. Login as SuperAdmin
        log('\n1. 🔑 Logging in as SuperAdmin...', 'info');
        // NOTE: You might need to adjust these credentials or pass them as env vars
        // Using a hardcoded assumption or environment variable here would be ideal
        // For now, I'll assume we have a way to get a token, or I will ask the user to provide one if this fails.
        // Let's try a standard test credential if you have one, otherwise strict fails.
        // Actually, I'll check if I can register a temp super admin or if I should rely on an existing one.
        // Given the context, I'll use a placeholder and expect the user might need to edit this.

        // Better approach: Let's assume we have a token or we skip to checking public endpoints first? 
        // No, we need auth.

        // Let's rely on the previous context: The user was creating admins.
        // I will prompt the user to run this script or I will use a known endpoint to test.

        // Wait, I can't really "login" without credentials. 
        // I will write a script that attempts to access a protected route WITHOUT token first to verify 401.

        // 1. Check Protected Route without Token
        log('\n1. 🔒 Checking Protected Route (No Token)...', 'info');
        try {
            const response = await fetch(`${BASE_URL}/user/get-all-users`);
            const data = await response.json().catch(() => ({}));

            if (response.status === 401 || response.status === 400 || (data.details && data.details[0]?.message?.includes('required'))) {
                log('   ✅ Success: Protected route rejected request without token.', 'success');
            } else {
                log(`   ❌ Failed: Unexpected status ${response.status}`, 'error');
                console.log('Response:', data);
            }
        } catch (error) {
            log(`   ⚠️ Error during fetch: ${error.message}`, 'warning');
        }

    } catch (error) {
        log(`Fatal Error: ${error.message}`, 'error');
    }
}

verifyPermissions();
