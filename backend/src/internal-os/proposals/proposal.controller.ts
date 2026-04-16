import {
    Controller,
    Get,
    Post,
    Patch,
    Body,
    Param,
    Query,
    UseGuards,
    Req,
} from '@nestjs/common';
import { ProposalService } from './proposal.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/proposals')
@UseGuards(InternalPermissionGuard)
export class ProposalController {
    constructor(private readonly proposalService: ProposalService) { }

    // =========================================
    // PROPOSALS
    // =========================================

    @Get()
    @RequirePermissions(PERMISSIONS.BILLING_VIEW)
    async listProposals(
        @Query('crmCompanyId') crmCompanyId?: string,
        @Query('status') status?: string,
        @Query('createdById') createdById?: string,
    ) {
        return this.proposalService.listProposals({ crmCompanyId, status, createdById });
    }

    @Get(':id')
    @RequirePermissions(PERMISSIONS.BILLING_VIEW)
    async getProposal(@Param('id') id: string) {
        return this.proposalService.getProposal(id);
    }

    @Post()
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async createProposal(
        @Body() body: {
            crmCompanyId: string;
            dealId?: string;
            title: string;
            items: Array<{
                itemType: string;
                description: string;
                quantity: number;
                unit?: string;
                unitPrice: number;
                billingCycle?: string;
            }>;
            discount?: number;
            validDays?: number;
            notes?: string;
            termsConditions?: string;
        },
        @Req() req: any,
    ) {
        return this.proposalService.createProposal(body, req.user.sub);
    }

    @Patch(':id/send')
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async sendProposal(@Param('id') id: string, @Req() req: any) {
        return this.proposalService.sendProposal(id, req.user.sub);
    }

    @Patch(':id/viewed')
    async markViewed(@Param('id') id: string) {
        return this.proposalService.markProposalViewed(id);
    }

    @Patch(':id/accept')
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async acceptProposal(@Param('id') id: string, @Req() req: any) {
        return this.proposalService.acceptProposal(id, req.user.sub);
    }

    // =========================================
    // CONTRACTS
    // =========================================

    @Get('contracts/list')
    @RequirePermissions(PERMISSIONS.BILLING_VIEW)
    async listContracts(
        @Query('crmCompanyId') crmCompanyId?: string,
        @Query('status') status?: string,
        @Query('expiringWithinDays') expiringWithinDays?: string,
    ) {
        return this.proposalService.listContracts({
            crmCompanyId,
            status,
            expiringWithinDays: expiringWithinDays ? parseInt(expiringWithinDays) : undefined,
        });
    }

    @Get('contracts/:id')
    @RequirePermissions(PERMISSIONS.BILLING_VIEW)
    async getContract(@Param('id') id: string) {
        return this.proposalService.getContract(id);
    }

    @Post('contracts')
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async createContract(
        @Body() body: {
            crmCompanyId: string;
            proposalId?: string;
            title: string;
            contractType?: string;
            totalValue: number;
            startDate: string;
            endDate: string;
            autoRenew?: boolean;
            renewalTerms?: string;
        },
        @Req() req: any,
    ) {
        return this.proposalService.createContract(
            {
                ...body,
                startDate: new Date(body.startDate),
                endDate: new Date(body.endDate),
            },
            req.user.sub,
        );
    }

    @Patch('contracts/:id/sign')
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async signContract(
        @Param('id') id: string,
        @Body('signedBy') signedBy: string,
        @Body('documentUrl') documentUrl: string,
        @Req() req: any,
    ) {
        return this.proposalService.signContract(id, signedBy, documentUrl, req.user.sub);
    }

    @Patch('contracts/:id/activate')
    @RequirePermissions(PERMISSIONS.BILLING_MANAGE)
    async activateContract(@Param('id') id: string, @Req() req: any) {
        return this.proposalService.activateContract(id, req.user.sub);
    }

    // =========================================
    // METRICS
    // =========================================

    @Get('metrics/proposals')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getProposalMetrics(
        @Query('startDate') startDate: string,
        @Query('endDate') endDate: string,
    ) {
        return this.proposalService.getProposalMetrics(new Date(startDate), new Date(endDate));
    }

    @Get('metrics/contracts')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getContractValue() {
        return this.proposalService.getContractValue();
    }
}
