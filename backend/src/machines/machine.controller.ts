import { Controller, Get, Patch, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { MachineService } from './machine.service';

@ApiTags('Machines')
@Controller('machines')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MachineController {
    constructor(private machineService: MachineService) { }

    @Get()
    @ApiOperation({ summary: 'Get all machines for the branch' })
    @ApiResponse({ status: 200, description: 'List of machines with heartbeat status' })
    async getMachines(@Request() req: any) {
        const branchId = req.user.branchId;
        return this.machineService.getMachines(branchId);
    }

    @Get('health')
    @ApiOperation({ summary: 'Get machine health summary for dashboard' })
    @ApiResponse({ status: 200, description: 'Summary of machine statuses and heartbeats' })
    async getMachineHealth(@Request() req: any) {
        const branchId = req.user.branchId;
        return this.machineService.getMachineHealthSummary(branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a single machine by ID' })
    @ApiResponse({ status: 200, description: 'Machine details' })
    async getMachine(@Param('id') id: string, @Request() req: any) {
        const branchId = req.user.branchId;
        return this.machineService.getMachine(id, branchId);
    }

    @Patch(':id/heartbeat')
    @ApiOperation({ summary: 'Update machine heartbeat (called by operators or IoT)' })
    @ApiResponse({ status: 200, description: 'Machine heartbeat updated' })
    async updateHeartbeat(
        @Param('id') id: string,
        @Body() data: { currentProduct?: string; currentSpeed?: string; efficiency?: number; status?: string },
        @Request() req: any
    ) {
        const branchId = req.user.branchId;
        return this.machineService.updateHeartbeat(id, branchId, data);
    }

    @Patch(':id/status')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Update machine status (admin/manager only)' })
    @ApiResponse({ status: 200, description: 'Machine status updated' })
    async updateStatus(
        @Param('id') id: string,
        @Body() data: { status: string },
        @Request() req: any
    ) {
        const branchId = req.user.branchId;
        const userId = req.user.id;
        return this.machineService.updateMachineStatus(id, branchId, data.status, userId);
    }
}
