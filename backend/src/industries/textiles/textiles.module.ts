import { Module } from '@nestjs/common';
import { TextilesController } from './textiles.controller';
import { TextilesService } from './textiles.service';
import { PrismaModule } from '../../prisma/prisma.module';

/**
 * TextilesModule - Textiles Industry Module
 * 
 * Features:
 * - Yarn and fabric tracking
 * - Dyeing and finishing
 * - Quality certification (OEKO-TEX, GOTS)
 */
@Module({
    imports: [PrismaModule],
    controllers: [TextilesController],
    providers: [TextilesService],
    exports: [TextilesService],
})
export class TextilesModule { }
