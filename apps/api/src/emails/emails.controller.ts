import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { EmailsService } from './emails.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../entities/user.entity';

@Controller('emails')
export class EmailsController {
  constructor(private readonly emailsService: EmailsService) {}

  @Post('test')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  async sendTestEmail(@Body() { to }: { to: string }) {
    return this.emailsService.sendTestEmail(to);
  }

  @Post('test-template')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  async sendTestTemplateEmail(
    @Body() { to, templateId }: { to: string; templateId: string }
  ) {
    return this.emailsService.sendTestTemplateEmail(to, templateId);
  }
}



