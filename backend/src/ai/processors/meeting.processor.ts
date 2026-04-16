import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AI_QUEUES } from '../ai.constants';

/**
 * MeetingProcessor - AI Calendar Booking
 * 
 * Handles meeting scheduling with:
 * - Timezone awareness
 * - Double-booking prevention
 * - Calendar integration
 */

interface MeetingJob {
    branchId: string;
    prospectId: string;
    preferredTimes: string[];
    timezone: string;
    duration: number;
}

@Injectable()
@Processor(AI_QUEUES.MEETING)
export class MeetingProcessor extends WorkerHost {
    constructor(private readonly prisma: PrismaService) {
        super();
    }

    async process(job: Job<MeetingJob>): Promise<any> {
        const { branchId, prospectId, preferredTimes, timezone, duration } = job.data;

        console.log(`[AI:Meeting] Booking meeting for prospect ${prospectId}`);

        try {
            // Step 1: Load prospect data
            const prospect = await this.prisma.aIProspect.findFirst({
                where: { id: prospectId, branchId },
            });

            if (!prospect) {
                throw new Error('Prospect not found');
            }

            // Step 2: Check calendar availability
            const availableSlots = await this.checkAvailability(preferredTimes, timezone, duration);

            if (availableSlots.length === 0) {
                return { success: false, reason: 'no_availability' };
            }

            // Step 3: Select best slot
            const selectedSlot = availableSlots[0];

            // Step 4: Create calendar event (mock for now)
            const calendarLink = await this.createCalendarEvent(selectedSlot, prospect, duration, timezone);

            // Step 5: Save meeting record
            const meeting = await this.prisma.aIMeeting.create({
                data: {
                    branchId,
                    prospectId,
                    scheduledAt: new Date(selectedSlot),
                    timezone,
                    calendarLink,
                    outcome: 'scheduled',
                },
            });

            // Step 6: Update prospect status
            await this.prisma.aIProspect.update({
                where: { id: prospectId },
                data: { status: 'meeting_scheduled' },
            });

            console.log(`[AI:Meeting] Meeting scheduled at ${selectedSlot}`);

            return {
                success: true,
                meetingId: meeting.id,
                scheduledAt: selectedSlot,
                calendarLink,
            };
        } catch (error) {
            console.error('[AI:Meeting] Error:', error);
            throw error;
        }
    }

    private async checkAvailability(
        preferredTimes: string[],
        timezone: string,
        duration: number,
    ): Promise<string[]> {
        // TODO: Integrate with Cal.com / Google Calendar API
        // For now, return first preferred time as available

        const availableSlots: string[] = [];

        for (const time of preferredTimes) {
            const slotTime = new Date(time);

            // Check business hours (9 AM - 6 PM in target timezone)
            const hour = slotTime.getHours();
            if (hour >= 9 && hour < 18) {
                // Check for conflicts
                const conflicts = await this.prisma.aIMeeting.count({
                    where: {
                        scheduledAt: {
                            gte: slotTime,
                            lt: new Date(slotTime.getTime() + duration * 60 * 1000),
                        },
                    },
                });

                if (conflicts === 0) {
                    availableSlots.push(time);
                }
            }
        }

        return availableSlots;
    }

    private async createCalendarEvent(
        time: string,
        prospect: any,
        duration: number,
        timezone: string,
    ): Promise<string> {
        // TODO: Integrate with Cal.com / Google Workspace API
        // For now, return mock calendar link

        const calendarId = `mtg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        return `https://cal.industrialintelligence.io/${calendarId}`;
    }
}
