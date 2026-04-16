import { Module, DynamicModule } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { KpiSnapshotProcessor } from './kpi-snapshot.processor';
import { ReportProcessor } from './report.processor';
import { JobSchedulerService } from './job-scheduler.service';
import { ReportsModule } from '../reports/reports.module';

/**
 * JobsModule - Background job processing with BullMQ
 * 
 * Redis connection format: redis://username:password@host:port
 */
@Module({})
export class JobsModule {
    static forRoot(): DynamicModule {
        const redisUrl = process.env.REDIS_URL;

        // If no Redis configured, load module without Bull
        if (!redisUrl) {
            console.log('[JobsModule] No REDIS_URL configured, running without queue support');
            return {
                module: JobsModule,
                imports: [ScheduleModule.forRoot(), ReportsModule],
                providers: [JobSchedulerService],
                exports: [JobSchedulerService],
            };
        }

        // Parse Redis URL: redis://username:password@host:port
        let redisHost = 'localhost';
        let redisPort = 6379;
        let redisPassword: string | undefined;
        let redisUsername: string | undefined;

        try {
            const url = new URL(redisUrl);
            redisHost = url.hostname;
            redisPort = parseInt(url.port) || 6379;
            redisPassword = url.password || undefined;
            redisUsername = url.username || undefined;
            console.log(`[JobsModule] Connecting to Redis at ${redisHost}:${redisPort}`);
        } catch (err) {
            console.warn('[JobsModule] Invalid REDIS_URL format:', err);
            return {
                module: JobsModule,
                imports: [ScheduleModule.forRoot(), ReportsModule],
                providers: [JobSchedulerService],
                exports: [JobSchedulerService],
            };
        }

        return {
            module: JobsModule,
            imports: [
                ScheduleModule.forRoot(),
                BullModule.forRoot({
                    connection: {
                        host: redisHost,
                        port: redisPort,
                        password: redisPassword,
                        username: redisUsername,
                    },
                    defaultJobOptions: {
                        attempts: 3,
                        backoff: { type: 'exponential', delay: 1000 },
                        removeOnComplete: 100,
                        removeOnFail: 50,
                    },
                }),
                BullModule.registerQueue(
                    { name: 'kpi-snapshots' },
                    { name: 'reports' },
                ),
                ReportsModule,
            ],
            providers: [KpiSnapshotProcessor, ReportProcessor, JobSchedulerService],
            exports: [BullModule, JobSchedulerService],
        };
    }
}
