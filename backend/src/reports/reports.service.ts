import { Injectable, StreamableFile } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const PDFDocument = require('pdfkit');
import {
    GenerateReportDto,
    ReportMetadataDto,
    ReportType,
    ReportFormat,
    DailyProductionReportData,
} from './dto/report.dto';

@Injectable()
export class ReportsService {
    constructor(private prisma: PrismaService) { }

    async generateReport(branchId: string, dto: GenerateReportDto): Promise<Buffer | DailyProductionReportData> {
        const startDate = new Date(dto.startDate);
        const endDate = new Date(dto.endDate);

        // Get report data based on type
        const data = await this.getReportData(branchId, dto.type, startDate, endDate, dto.machineIds);

        if (dto.format === ReportFormat.JSON) {
            return data as DailyProductionReportData;
        }

        // Generate PDF
        return this.generatePDF(dto.type, data, startDate, endDate);
    }

    private async getReportData(
        branchId: string,
        type: ReportType,
        startDate: Date,
        endDate: Date,
        machineIds?: string[],
    ): Promise<DailyProductionReportData> {
        const where: any = {
            branchId,
            createdAt: { gte: startDate, lte: endDate },
        };

        if (machineIds?.length) {
            where.machineId = { in: machineIds };
        }

        // Get production batches
        const batches = await this.prisma.productionBatch.findMany({
            where,
            include: {
                machine: { select: { id: true, name: true } },
            },
        });

        // Aggregate data
        let totalTarget = 0;
        let totalProduced = 0;
        let totalRejected = 0;
        const machineBreakdown: Record<string, any> = {};

        for (const batch of batches) {
            totalTarget += batch.targetQty;
            totalProduced += batch.producedQty;
            totalRejected += batch.rejectedQty;

            if (batch.machine) {
                if (!machineBreakdown[batch.machineId!]) {
                    machineBreakdown[batch.machineId!] = {
                        machineId: batch.machineId,
                        machineName: batch.machine.name,
                        target: 0,
                        produced: 0,
                        rejected: 0,
                    };
                }
                machineBreakdown[batch.machineId!].target += batch.targetQty;
                machineBreakdown[batch.machineId!].produced += batch.producedQty;
                machineBreakdown[batch.machineId!].rejected += batch.rejectedQty;
            }
        }

        const achievementPercent = totalTarget > 0 ? (totalProduced / totalTarget) * 100 : 0;
        const qualityRate = totalProduced > 0 ? ((totalProduced - totalRejected) / totalProduced) * 100 : 100;
        const oee = (achievementPercent / 100) * (qualityRate / 100) * 0.85 * 100; // Assume 85% availability

        return {
            date: `${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`,
            totalTarget,
            totalProduced,
            totalRejected,
            achievementPercent: Math.round(achievementPercent * 10) / 10,
            qualityRate: Math.round(qualityRate * 10) / 10,
            oee: Math.round(oee * 10) / 10,
            machineBreakdown: Object.values(machineBreakdown).map((m: any) => ({
                ...m,
                efficiency: m.target > 0 ? Math.round((m.produced / m.target) * 1000) / 10 : 0,
            })),
            topIssues: [],
        };
    }

    private async generatePDF(
        type: ReportType,
        data: DailyProductionReportData,
        startDate: Date,
        endDate: Date,
    ): Promise<Buffer> {
        return new Promise((resolve, reject) => {
            const doc = new PDFDocument({ margin: 50 });
            const chunks: Buffer[] = [];

            doc.on('data', (chunk: Buffer) => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);

            // Header
            doc.fontSize(20).font('Helvetica-Bold').text('Industrial Intelligence', { align: 'center' });
            doc.fontSize(14).font('Helvetica').text(`${this.getReportTitle(type)}`, { align: 'center' });
            doc.fontSize(10).text(`Period: ${startDate.toDateString()} - ${endDate.toDateString()}`, { align: 'center' });
            doc.moveDown(2);

            // KPI Summary
            doc.fontSize(14).font('Helvetica-Bold').text('Key Performance Indicators');
            doc.moveDown(0.5);

            doc.fontSize(11).font('Helvetica');
            doc.text(`Target: ${data.totalTarget.toLocaleString()} units`);
            doc.text(`Produced: ${data.totalProduced.toLocaleString()} units`);
            doc.text(`Rejected: ${data.totalRejected.toLocaleString()} units`);
            doc.text(`Achievement: ${data.achievementPercent}%`);
            doc.text(`Quality Rate: ${data.qualityRate}%`);
            doc.text(`OEE: ${data.oee}%`);
            doc.moveDown(2);

            // Machine Breakdown
            if (data.machineBreakdown.length > 0) {
                doc.fontSize(14).font('Helvetica-Bold').text('Machine Performance');
                doc.moveDown(0.5);

                doc.fontSize(10).font('Helvetica');
                for (const m of data.machineBreakdown) {
                    doc.text(`${m.machineName}: ${m.produced}/${m.target} (${m.efficiency}% efficiency)`);
                }
            }

            // Footer
            doc.moveDown(3);
            doc.fontSize(8).text(`Generated: ${new Date().toISOString()}`, { align: 'right' });

            doc.end();
        });
    }

    private getReportTitle(type: ReportType): string {
        const titles: Record<ReportType, string> = {
            [ReportType.DAILY_PRODUCTION]: 'Daily Production Report',
            [ReportType.WEEKLY_OEE]: 'Weekly OEE Report',
            [ReportType.MONTHLY_VARIANCE]: 'Monthly Variance Report',
            [ReportType.QUALITY_SUMMARY]: 'Quality Summary Report',
            [ReportType.ENERGY_CONSUMPTION]: 'Energy Consumption Report',
            [ReportType.EXECUTIVE_DASHBOARD]: 'Executive Dashboard Report',
        };
        return titles[type];
    }

    async listReports(branchId: string): Promise<ReportMetadataDto[]> {
        // In a full implementation, this would query stored reports
        // For now, return empty array
        return [];
    }
}
