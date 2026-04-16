import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

/**
 * Standard pagination query DTO for all list endpoints
 */
export class PaginationQueryDto {
    @ApiPropertyOptional({ minimum: 1, default: 1, description: 'Page number' })
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @IsOptional()
    page?: number = 1;

    @ApiPropertyOptional({ minimum: 1, maximum: 100, default: 20, description: 'Items per page' })
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    @IsOptional()
    limit?: number = 20;

    @ApiPropertyOptional({ description: 'Sort field' })
    @IsOptional()
    sortBy?: string;

    @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc', description: 'Sort order' })
    @IsOptional()
    sortOrder?: 'asc' | 'desc' = 'desc';

    @ApiPropertyOptional({ description: 'Search query' })
    @IsOptional()
    search?: string;
}

/**
 * Standard paginated response wrapper
 */
export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
    };
}

/**
 * Utility class for pagination operations
 */
export class PaginationUtil {
    /**
     * Calculate skip value for Prisma queries
     */
    static getSkip(page: number, limit: number): number {
        return (page - 1) * limit;
    }

    /**
     * Create paginated response from query results
     */
    static createResponse<T>(
        data: T[],
        total: number,
        page: number,
        limit: number,
    ): PaginatedResponse<T> {
        const totalPages = Math.ceil(total / limit);
        return {
            data,
            meta: {
                total,
                page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
            },
        };
    }

    /**
     * Build Prisma orderBy clause from sort parameters
     */
    static getOrderBy(sortBy?: string, sortOrder?: 'asc' | 'desc'): Record<string, 'asc' | 'desc'> | undefined {
        if (!sortBy) return undefined;
        return { [sortBy]: sortOrder || 'desc' };
    }

    /**
     * Build Prisma where clause for search across multiple fields
     */
    static getSearchWhere(search: string | undefined, fields: string[]): Record<string, any> | undefined {
        if (!search || fields.length === 0) return undefined;

        return {
            OR: fields.map(field => ({
                [field]: {
                    contains: search,
                    mode: 'insensitive',
                },
            })),
        };
    }
}
