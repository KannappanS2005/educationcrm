export function normalizePhone(phone: string): string {
    // Remove all non-numeric characters
    let cleaned = phone.replace(/\D/g, "");

    // Handle Indian numbers (assuming typical use case based on "+91" examples)
    // If it starts with 91 and is > 10 digits, keep it.
    // If it is 10 digits, add 91.
    // This is a basic rule, can be expanded.

    if (cleaned.length === 10) {
        cleaned = "91" + cleaned;
    } else if (cleaned.length > 12) {
        // if too long, maybe just take last 10?? 
        // For safety in this CRM, let's just keep the digits if it looks like a valid int'l number
    }

    // Return standard format (e.g., +9190000...)
    return "+" + cleaned;
}

export function normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
}

export function generateFingerprint(row: any): string {
    // User opted out of fingerprint storage, but we can still use a hash for comparison if needed in memory.
    // For now returning generic string or can be removed if strictly not used.
    return JSON.stringify(row);
}
