import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

/**
 * CorrelationMiddleware - Request Tracing Foundation
 * 
 * Adds correlation ID to every request for distributed tracing.
 * Essential for debugging in multi-service architecture.
 * 
 * Usage:
 * - Every request gets a unique correlation ID
 * - ID is passed through to all downstream services via headers
 * - ID is included in all log entries
 * - ID is returned in response headers for client debugging
 */

export const CORRELATION_ID_HEADER = 'x-correlation-id';

// Extend Express Request type
declare global {
    namespace Express {
        interface Request {
            correlationId?: string;
        }
    }
}

@Injectable()
export class CorrelationMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction) {
        // Use existing correlation ID from upstream or generate new one
        const correlationId =
            (req.headers[CORRELATION_ID_HEADER] as string) || randomUUID();

        // Attach to request for use in services
        req.correlationId = correlationId;

        // Include in response headers for client debugging
        res.setHeader(CORRELATION_ID_HEADER, correlationId);

        // Add to request headers for downstream services
        req.headers[CORRELATION_ID_HEADER] = correlationId;

        next();
    }
}

/**
 * Get correlation ID from current request
 * Use in services for logging
 */
export function getCorrelationId(req: Request): string {
    return req.correlationId || 'unknown';
}

/**
 * Logger context with correlation ID
 * Use with Pino for structured logging
 */
export function logContext(req: Request): Record<string, string> {
    return {
        correlationId: req.correlationId || 'unknown',
        method: req.method,
        path: req.path,
        userAgent: req.headers['user-agent'] || 'unknown',
    };
}
