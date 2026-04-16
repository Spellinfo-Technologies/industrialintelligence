import { Module } from '@nestjs/common';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';

@Module({
    imports: [
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService): JwtModuleOptions => {
                const secret = configService.get<string>('JWT_SECRET');
                if (!secret) {
                    throw new Error('FATAL: JWT_SECRET environment variable is not set. Application cannot start.');
                }
                if (secret.length < 32) {
                    throw new Error('FATAL: JWT_SECRET must be at least 32 characters long for security.');
                }
                const expiresIn = configService.get<string>('JWT_EXPIRES_IN') || '7d';
                return {
                    secret,
                    signOptions: {
                        expiresIn: expiresIn as any, // JWT library expects union type
                    },
                };
            },
            inject: [ConfigService],
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService, JwtStrategy],
    exports: [AuthService, JwtModule],
})
export class AuthModule { }

