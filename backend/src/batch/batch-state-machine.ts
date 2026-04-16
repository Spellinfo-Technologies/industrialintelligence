import { BadRequestException } from '@nestjs/common';
import { BatchStatus } from './dto/batch.dto';

/**
 * Batch State Machine
 * 
 * Pattern: Inspired by Laravel BatchStateMachine.php
 * Defines valid status transitions for production batches
 */
export class BatchStateMachine {
    private static readonly transitions: Record<BatchStatus, BatchStatus[]> = {
        [BatchStatus.SCHEDULED]: [BatchStatus.IN_PROGRESS, BatchStatus.CANCELLED],
        [BatchStatus.IN_PROGRESS]: [BatchStatus.PAUSED, BatchStatus.COMPLETED, BatchStatus.CANCELLED],
        [BatchStatus.PAUSED]: [BatchStatus.IN_PROGRESS, BatchStatus.CANCELLED],
        [BatchStatus.COMPLETED]: [], // Terminal state
        [BatchStatus.CANCELLED]: [], // Terminal state
    };

    /**
     * Check if a transition is valid
     */
    static canTransition(from: BatchStatus, to: BatchStatus): boolean {
        const allowedTransitions = this.transitions[from] || [];
        return allowedTransitions.includes(to);
    }

    /**
     * Validate and perform transition (throws on invalid)
     */
    static validateTransition(from: BatchStatus, to: BatchStatus): void {
        if (!this.canTransition(from, to)) {
            throw new BadRequestException(
                `Invalid status transition: ${from} → ${to}. ` +
                `Allowed: ${this.transitions[from]?.join(', ') || 'none'}`
            );
        }
    }

    /**
     * Get allowed next statuses
     */
    static getAllowedTransitions(from: BatchStatus): BatchStatus[] {
        return this.transitions[from] || [];
    }

    /**
     * Check if status is terminal (no further transitions)
     */
    static isTerminal(status: BatchStatus): boolean {
        return this.transitions[status]?.length === 0;
    }
}
