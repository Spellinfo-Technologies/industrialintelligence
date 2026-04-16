import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Response DTOs for Dashboard API

export class ProductionStatsDto {
    @ApiProperty({ example: 15000, description: 'Target production quantity for today' })
    targetQty: number;

    @ApiProperty({ example: 9823, description: 'Achieved production quantity today' })
    achievedQty: number;

    @ApiProperty({ example: 'boxes', description: 'Production unit (boxes, bags, etc.)' })
    unit: string;

    @ApiProperty({ example: 65.5, description: 'Progress percentage' })
    progress: number;

    @ApiProperty({ example: 82.4, description: 'Current OEE percentage' })
    oee: number;

    @ApiProperty({ example: 98.7, description: 'Current quality rate percentage' })
    qualityRate: number;

    @ApiProperty({ example: 7, description: 'Number of running machines' })
    runningMachines: number;

    @ApiProperty({ example: 8, description: 'Total number of machines' })
    totalMachines: number;

    @ApiProperty({ example: 12, description: 'Total orders for today' })
    ordersToday: number;

    @ApiProperty({ example: 8, description: 'Completed orders today' })
    completedToday: number;
}

export class MachineStatusDto {
    @ApiProperty()
    id: string;

    @ApiProperty({ example: 'Corrugator #1' })
    name: string;

    @ApiProperty({ example: 'running' })
    status: string;

    @ApiPropertyOptional({ example: '5-Ply Box 400x300' })
    currentProduct?: string;

    @ApiPropertyOptional({ example: '145 m/min' })
    speed?: string;

    @ApiProperty({ example: 94 })
    efficiency: number;

    @ApiProperty({ example: 'online', description: 'Heartbeat status: online, stale, offline, unknown' })
    heartbeatStatus: string;

    @ApiPropertyOptional({ example: '2024-12-28T10:15:00Z' })
    lastHeartbeat?: string;
}

export class AlertDto {
    @ApiProperty()
    id: string;

    @ApiProperty({ example: 'critical' })
    type: string;

    @ApiProperty({ example: 'machine' })
    category: string;

    @ApiProperty({ example: 'Machine #4: Bearing temperature high' })
    title: string;

    @ApiPropertyOptional({ example: '73°C (Threshold: 65°C)' })
    detail?: string;

    @ApiProperty({ example: '15 min ago' })
    timeAgo: string;

    @ApiPropertyOptional({ example: 'View Machine' })
    actionLabel?: string;

    @ApiPropertyOptional({ example: '/dashboard/machines/4' })
    actionLink?: string;
}

export class OrderDto {
    @ApiProperty()
    id: string;

    @ApiProperty({ example: 'ORD-2847' })
    orderNo: string;

    @ApiProperty({ example: 'ABC Pharmaceuticals' })
    customerName: string;

    @ApiProperty({ example: 5000 })
    quantity: number;

    @ApiProperty({ example: 'Today 4:00 PM' })
    dueDate: string;

    @ApiProperty({ example: 'qc_pending' })
    status: string;

    @ApiProperty({ example: 95 })
    progress: number;
}

export class DashboardSummaryDto {
    @ApiProperty({ type: ProductionStatsDto })
    stats: ProductionStatsDto;

    @ApiProperty({ type: [MachineStatusDto] })
    machines: MachineStatusDto[];

    @ApiProperty({ type: [AlertDto] })
    alerts: AlertDto[];

    @ApiProperty({ type: [OrderDto] })
    urgentOrders: OrderDto[];
}
