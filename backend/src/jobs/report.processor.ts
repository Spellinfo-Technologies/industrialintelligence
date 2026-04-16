import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { ReportsService } from '../reports/reports.service';
import { ReportType, ReportFormat } from '../reports/dto/report.dto';

export interface ReportJobData {
    branchId: string;
    type: ReportType;
    format: ReportFormat;
    startDate: string;
    endDate: string;
    machineIds?: string[];
    recipientEmail?: string;
}

@Injectable()
@Processor('reports')
export class ReportProcessor extends WorkerHost {
    private readonly logger = new Logger(ReportProcessor.name);

    constructor(private reportsService: ReportsService) {
        super();
    }

    async process(job: Job<ReportJobData>): Promise<{ success: boolean; fileName?: string }> {
        const { branchId, type, format, startDate, endDate, machineIds, recipientEmail } = job.data;
        this.logger.log(`Generating ${type} report for branch ${branchId}`);

        try {
            const result = await this.reportsService.generateReport(branchId, {
                type,
                format,
                startDate,
                endDate,
                machineIds,
            });

            const fileName = `report_${type}_${Date.now()}.${format === ReportFormat.PDF ? 'pdf' : 'json'}`;

            // In production, this would:
            // 1. Store the report to S3/storage
            // 2. Email the report to recipientEmail if provided
            // 3. Store metadata in database

            this.logger.log(`Report generated successfully: ${fileName}`);

            return { success: true, fileName };
        } catch (error) {
            this.logger.error(`Failed to generate ${type} report for branch ${branchId}`, error);
            throw error;
        }
    }
}
