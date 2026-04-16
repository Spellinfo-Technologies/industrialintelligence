import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('health')
@Controller('health')
@SkipThrottle() // Health checks should not be rate limited
export class HealthController {
    constructor(private prisma: PrismaService) { }

    /**
     * Liveness probe - Is the application running?
     */
    @Get()
    @ApiOperation({ summary: 'Liveness check - is the service running?' })
    @ApiResponse({ status: 200, description: 'Service is alive' })
    health() {
        return {
            status: 'ok',
            service: 'industrial-intelligence-api',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
        };
    }

    /**
     * Readiness probe - Can the application serve requests?
     * Checks database connectivity
     */
    @Get('ready')
    @ApiOperation({ summary: 'Readiness check - can the service handle requests?' })
    @ApiResponse({ status: 200, description: 'Service is ready' })
    @ApiResponse({ status: 503, description: 'Service is not ready' })
    async ready() {
        try {
            // Test database connection
            await this.prisma.$queryRaw`SELECT 1`;

            return {
                status: 'ready',
                timestamp: new Date().toISOString(),
                checks: {
                    database: 'connected',
                },
            };
        } catch (error) {
            return {
                status: 'not_ready',
                timestamp: new Date().toISOString(),
                checks: {
                    database: 'disconnected',
                    error: error instanceof Error ? error.message : 'Unknown error',
                },
            };
        }
    }

    /**
     * Detailed health metrics for monitoring
     */
    @Get('metrics')
    @ApiOperation({ summary: 'Detailed health metrics' })
    @ApiResponse({ status: 200, description: 'Health metrics' })
    async metrics() {
        const memoryUsage = process.memoryUsage();

        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            memory: {
                heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024) + ' MB',
                heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024) + ' MB',
                rss: Math.round(memoryUsage.rss / 1024 / 1024) + ' MB',
            },
            node: {
                version: process.version,
                platform: process.platform,
                arch: process.arch,
            },
        };
    }
}
