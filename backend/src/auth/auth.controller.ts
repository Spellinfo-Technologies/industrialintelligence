import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, AuthResponseDto } from './dto/auth.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('register')
    @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 registration attempts per minute
    @ApiOperation({ summary: 'Register new user and company' })
    @ApiResponse({ status: 201, type: AuthResponseDto })
    @ApiResponse({ status: 429, description: 'Too many registration attempts' })
    async register(@Body() dto: RegisterDto) {
        return this.authService.register(dto);
    }

    @Post('login')
    @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 login attempts per minute (brute force protection)
    @ApiOperation({ summary: 'Login with email, password, and company code' })
    @ApiResponse({ status: 200, type: AuthResponseDto })
    @ApiResponse({ status: 429, description: 'Too many login attempts - please wait' })
    async login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get current user profile' })
    async getProfile(@Request() req: any) {
        return this.authService.getProfile(req.user.userId);
    }
}

