import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { EmailTemplatesService } from './email-templates.service';
import { EmailTemplate } from '../entities/email-template.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../entities/user.entity';

@Controller('email-templates')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN)
export class EmailTemplatesController {
  constructor(private readonly emailTemplatesService: EmailTemplatesService) {}

  @Get()
  async findAll() {
    const templates = await this.emailTemplatesService.findAll();
    return {
      ok: true,
      data: templates,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const template = await this.emailTemplatesService.findOne(id);
    console.log(`[EmailTemplatesController] GET ${id} - HTML length: ${template.htmlContent?.length}`);
    return {
      ok: true,
      data: template,
    };
  }

  @Post()
  async create(@Body() data: Partial<EmailTemplate>) {
    const template = await this.emailTemplatesService.create(data);
    return {
      ok: true,
      data: template,
      message: 'Template created successfully',
    };
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() data: Partial<EmailTemplate>) {
    console.log(`[EmailTemplatesController] PUT ${id} - Incoming HTML length: ${data.htmlContent?.length}`);
    const template = await this.emailTemplatesService.update(id, data);
    console.log(`[EmailTemplatesController] PUT ${id} - Saved HTML length: ${template.htmlContent?.length}`);
    return {
      ok: true,
      data: template,
      message: 'Template updated successfully',
    };
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    await this.emailTemplatesService.delete(id);
    return {
      ok: true,
      message: 'Template deleted successfully',
    };
  }
}

