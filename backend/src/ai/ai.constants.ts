/**
 * AI Queue Constants
 * 
 * Separated from ai.module.ts to avoid circular dependencies
 * with processor files that import these constants.
 * 
 * Note: BullMQ queue names cannot contain colons (:)
 */
export const AI_QUEUES = {
    PROSPECTING: 'ai-prospecting',
    OUTREACH: 'ai-outreach',
    MEETING: 'ai-meeting',
    SIGNALS: 'ai-signals',
    RETENTION: 'ai-retention',
};
