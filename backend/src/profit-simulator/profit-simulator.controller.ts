import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProfitSimulatorService } from './profit-simulator.service';
import {
    SimulationScenarioDto,
    SimulationResultDto,
    CompareSimulationsDto,
    ComparisonResultDto,
} from './dto/simulator.dto';

@ApiTags('profit-simulator')
@Controller('profit-simulator')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProfitSimulatorController {
    constructor(private readonly simulatorService: ProfitSimulatorService) { }

    @Post('simulate')
    @ApiOperation({ summary: 'Run a single profit simulation' })
    @ApiResponse({ status: 200, type: SimulationResultDto })
    simulate(@Body() scenario: SimulationScenarioDto): SimulationResultDto {
        return this.simulatorService.simulate(scenario);
    }

    @Post('compare')
    @ApiOperation({ summary: 'Compare multiple scenarios' })
    @ApiResponse({ status: 200, type: ComparisonResultDto })
    compare(@Body() dto: CompareSimulationsDto): ComparisonResultDto {
        return this.simulatorService.compare(dto);
    }

    @Post('sensitivity/price')
    @ApiOperation({ summary: 'Price sensitivity analysis' })
    @ApiResponse({ status: 200, type: [SimulationResultDto] })
    priceSensitivity(
        @Body() body: { scenario: SimulationScenarioDto; prices: number[] },
    ): SimulationResultDto[] {
        return this.simulatorService.priceSensitivity(body.scenario, body.prices);
    }

    @Post('sensitivity/volume')
    @ApiOperation({ summary: 'Volume sensitivity analysis' })
    @ApiResponse({ status: 200, type: [SimulationResultDto] })
    volumeSensitivity(
        @Body() body: { scenario: SimulationScenarioDto; volumes: number[] },
    ): SimulationResultDto[] {
        return this.simulatorService.volumeSensitivity(body.scenario, body.volumes);
    }
}
