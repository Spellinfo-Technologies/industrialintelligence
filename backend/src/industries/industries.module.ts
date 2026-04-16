import { Module } from '@nestjs/common';
import { CorrugationModule } from './corrugation/corrugation.module';
import { LabelsModule } from './labels/labels.module';
import { PharmaModule } from './pharma/pharma.module';
import { FoodModule } from './food/food.module';
import { TextilesModule } from './textiles/textiles.module';

/**
 * IndustriesModule - Central Industry Services Registration
 * 
 * Currently supported industries (5 of 19):
 * - Corrugated Packaging
 * - Labels & Stickers
 * - Pharmaceuticals (FDA/GMP)
 * - Food Processing (HACCP)
 * - Textiles
 * 
 * Remaining industries to add:
 * - Commercial Printing
 * - Flexible Packaging
 * - Metal Fabrication
 * - Plastics Injection
 * - Electronics Assembly
 * - Automotive Components
 * - Paper Mills
 * - Glass Manufacturing
 * - Ceramics
 * - Cement
 * - Chemical Processing
 * - Steel & Foundry
 * - Rubber Products
 * - Furniture Manufacturing
 */
@Module({
    imports: [
        CorrugationModule,
        LabelsModule,
        PharmaModule,
        FoodModule,
        TextilesModule,
    ],
    exports: [
        CorrugationModule,
        LabelsModule,
        PharmaModule,
        FoodModule,
        TextilesModule,
    ],
})
export class IndustriesModule { }
