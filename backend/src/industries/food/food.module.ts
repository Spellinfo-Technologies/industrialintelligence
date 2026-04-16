import { Module } from '@nestjs/common';
import { FoodController } from './food.controller';
import { FoodService } from './food.service';
import { PrismaModule } from '../../prisma/prisma.module';

/**
 * FoodModule - Food Processing Industry Module
 * 
 * HACCP/FSSAI compliant manufacturing:
 * - Critical Control Points (CCP) monitoring
 * - Temperature tracking
 * - Allergen management
 * - Traceability
 */
@Module({
    imports: [PrismaModule],
    controllers: [FoodController],
    providers: [FoodService],
    exports: [FoodService],
})
export class FoodModule { }
