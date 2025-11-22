import { 
  Controller, 
  Post, 
  Body, 
  UseGuards, 
  Request,
  Get,
  HttpCode,
  HttpStatus,
  Res,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';

import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, RefreshTokenDto } from './dto/auth.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(loginDto);
    
    // Set HTTP-only cookies
    this.setAuthCookies(response, result.tokens, result.rememberMe);
    
    return {
      user: result.user,
      accessToken: result.tokens.accessToken,
    };
  }

  @Post('register')
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.register(registerDto);
    
    // Set HTTP-only cookies
    this.setAuthCookies(response, result.tokens);
    
    return {
      user: result.user,
      accessToken: result.tokens.accessToken,
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const tokens = await this.authService.refreshTokens(refreshTokenDto.refreshToken);
    
    // Set HTTP-only cookies
    this.setAuthCookies(response, tokens);
    
    return {
      accessToken: tokens.accessToken,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@Request() req) {
    const fullUser = await this.authService.getUserWithRelations(req.user.id);
    return fullUser;
  }

  @Post('admin/login')
  @HttpCode(HttpStatus.OK)
  async adminLogin(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.adminLogin(loginDto);
    
    // Set HTTP-only cookies
    this.setAuthCookies(response, result.tokens);
    
    return {
      user: result.user,
      accessToken: result.tokens.accessToken,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @Request() req,
    @Body() body: { currentPassword: string; newPassword: string },
  ) {
    const { currentPassword, newPassword } = body;
    const userId = req.user.id;
    
    return await this.authService.changePassword(userId, currentPassword, newPassword);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Res({ passthrough: true }) response: Response) {
    // Clear cookies
    response.clearCookie(this.configService.get('COOKIE_NAME', 'auth-token'));
    response.clearCookie('refresh-token');
    
    return { message: 'Logged out successfully' };
  }

  private setAuthCookies(response: Response, tokens: { accessToken: string; refreshToken: string }, rememberMe?: boolean) {
    const isProduction = this.configService.get('NODE_ENV') === 'production';
    const cookieName = this.configService.get('COOKIE_NAME', 'auth-token');
    
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'strict' as const,
    };

    // Set extended expiry times if rememberMe is true
    const accessTokenMaxAge = rememberMe 
      ? 30 * 24 * 60 * 60 * 1000  // 30 days
      : 15 * 60 * 1000;           // 15 minutes
    
    const refreshTokenMaxAge = rememberMe 
      ? 90 * 24 * 60 * 60 * 1000  // 90 days
      : 7 * 24 * 60 * 60 * 1000;  // 7 days

    // Set access token cookie
    response.cookie(
      cookieName,
      tokens.accessToken,
      {
        ...cookieOptions,
        maxAge: accessTokenMaxAge,
      },
    );

    // Set refresh token cookie
    response.cookie('refresh-token', tokens.refreshToken, {
      ...cookieOptions,
      maxAge: refreshTokenMaxAge,
    });
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() body: { email: string }) {
    const { email } = body;
    
    if (!email) {
      throw new BadRequestException('Email is required');
    }

    return await this.authService.requestPasswordReset(email);
  }

  @Get('reset-password/:token/validate')
  @HttpCode(HttpStatus.OK)
  async validateResetToken(@Param('token') token: string) {
    if (!token) {
      throw new BadRequestException('Token is required');
    }

    return await this.authService.validateResetToken(token);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() body: { token: string; newPassword: string }) {
    const { token, newPassword } = body;

    if (!token || !newPassword) {
      throw new BadRequestException('Token and new password are required');
    }

    if (newPassword.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters long');
    }

    return await this.authService.resetPassword(token, newPassword);
  }
}