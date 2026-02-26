/**
 * String utility helper functions
 */
export class StringHelper {
    /**
     * Generate random string
     */
    static randomString(length: number = 10): string {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      let result = '';
      for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    }
  
    /**
     * Generate random email
     */
    static randomEmail(domain: string = 'test.com'): string {
      return `test_${this.randomString(8)}@${domain}`;
    }
  
    /**
     * Generate random number within range
     */
    static randomNumber(min: number, max: number): number {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }
  
    /**
     * Capitalize first letter
     */
    static capitalize(str: string): string {
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    }
  
    /**
     * Convert string to title case
     */
    static toTitleCase(str: string): string {
      return str
        .toLowerCase()
        .split(' ')
        .map((word) => this.capitalize(word))
        .join(' ');
    }
  
    /**
     * Remove special characters
     */
    static removeSpecialChars(str: string): string {
      return str.replace(/[^a-zA-Z0-9 ]/g, '');
    }
  
    /**
     * Truncate string
     */
    static truncate(str: string, maxLength: number): string {
      if (str.length <= maxLength) return str;
      return str.substring(0, maxLength) + '...';
    }
  }