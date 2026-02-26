/**
 * Date utility helper functions
 */
export class DateHelper {
    /**
     * Get current date in YYYY-MM-DD format
     */
    static getCurrentDate(): string {
      return new Date().toISOString().split('T')[0];
    }
  
    /**
     * Get current timestamp
     */
    static getCurrentTimestamp(): number {
      return Date.now();
    }
  
    /**
     * Get formatted date string
     */
    static getFormattedDate(format: 'short' | 'long' = 'short'): string {
      const date = new Date();
      if (format === 'short') {
        return date.toLocaleDateString('en-US');
      }
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
  
    /**
     * Add days to current date
     */
    static addDays(days: number): Date {
      const result = new Date();
      result.setDate(result.getDate() + days);
      return result;
    }
  
    /**
     * Format date for file names (YYYYMMDD_HHMMSS)
     */
    static getFileNameDate(): string {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
  
      return `${year}${month}${day}_${hours}${minutes}${seconds}`;
    }
}