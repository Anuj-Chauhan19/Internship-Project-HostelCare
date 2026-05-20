const  Util = class {
    static useProductionSettings() {
        return Util.parseBoolean(process.env.isProd)
    }
    static parseBoolean(b) {
        return (b + "").toLowerCase() == 'true'
    }
    static getBaseURL() {
        let baseURL = process.env.HOST
        if (Util.useProductionSettings() == false) {
            baseURL += ":" + process.env.PORT
        }
        return baseURL
    }

    static generateRandomPassword(length, includeAlphabets = false) {
        var result = '';
        var characters = ""
        if (includeAlphabets) {
            characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        } else {
            characters = '0123456789';
        }
        var charactersLength = characters.length;
        for (var i = 0; i < length; i++) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength));
        }
        return result;
    }

    /**
     * Generate a strong password that meets requirements:
     * - Minimum 8 characters
     * - Contains uppercase letters
     * - Contains lowercase letters
     * - Contains numbers
     * - Contains special characters (@$!%*#?&)
     * @returns {String} - Generated strong password
     */
    static generatePassword() {
        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        const numbers = '0123456789';
        const specialChars = '@$!%*#?&';
        
        let password = '';
        
        // Add at least one character from each category
        password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
        password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
        password += numbers.charAt(Math.floor(Math.random() * numbers.length));
        password += specialChars.charAt(Math.floor(Math.random() * specialChars.length));
        
        // Fill remaining characters (total length 12) with random mix
        const allChars = uppercase + lowercase + numbers + specialChars;
        for (let i = 4; i < 12; i++) {
            password += allChars.charAt(Math.floor(Math.random() * allChars.length));
        }
        
        // Shuffle the password
        password = password.split('').sort(() => Math.random() - 0.5).join('');
        
        return password;
    }

    /**
     * Generate enrollment number with format: YYBBSSSS
     * YY = Current year (last 2 digits, e.g., 26 for 2026)
     * BB = Block code (01-26 for A-Z)
     * SSSS = Sequence number (0001-9999)
     * @param {String} block - Block letter (A-Z)
     * @param {Number} sequenceNumber - Current sequence number
     * @returns {String} - Generated enrollment number
     */
    static generateEnrollmentNumber(block, sequenceNumber) {
        // Get last 2 digits of current year
        const year = new Date().getFullYear().toString().slice(-2);
        
        // Convert block letter to number (A=01, B=02, ..., Z=26)
        const blockLetter = block.toUpperCase();
        const blockNumber = (blockLetter.charCodeAt(0) - 'A'.charCodeAt(0) + 1).toString().padStart(2, '0');
        
        // Format sequence number with leading zeros (4 digits)
        const sequence = sequenceNumber.toString().padStart(4, '0');
        
        return `${year}${blockNumber}${sequence}`;
    }

    /**
     * Escape special regex characters and wrap search term for MongoDB regex queries
     * @param {String} searchTerm - The search term to wrap
     * @returns {String} - Escaped search term safe for regex queries
     */

    static escapeRegex(textStr = "") {
        return textStr.replace(/[/\-\\^$*+?.()|[\]{}]/g, '\\$&');
    }
    static wrapWithRegexQry(textStr = "") {
        return new RegExp(Util.escapeRegex(textStr))
    }
}


module.exports = Util