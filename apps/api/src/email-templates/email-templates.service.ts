import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmailTemplate, TemplateStatus } from '../entities/email-template.entity';

@Injectable()
export class EmailTemplatesService {
  private readonly logger = new Logger(EmailTemplatesService.name);

  constructor(
    @InjectRepository(EmailTemplate)
    private emailTemplatesRepository: Repository<EmailTemplate>,
  ) {}

  async findAll(): Promise<EmailTemplate[]> {
    return this.emailTemplatesRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<EmailTemplate> {
    const template = await this.emailTemplatesRepository.findOne({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException(`Template with ID ${id} not found`);
    }

    return template;
  }

  async create(data: Partial<EmailTemplate>): Promise<EmailTemplate> {
    const template = this.emailTemplatesRepository.create(data);
    return this.emailTemplatesRepository.save(template);
  }

  async update(id: string, data: Partial<EmailTemplate>): Promise<EmailTemplate> {
    this.logger.log(`Updating template ${id} with data:`, {
      name: data.name,
      subject: data.subject,
      htmlContentLength: data.htmlContent?.length,
      status: data.status,
    });
    
    const template = await this.findOne(id);
    this.logger.log(`Found existing template: ${template.name}`);
    
    // Update fields
    if (data.name) template.name = data.name;
    if (data.subject) template.subject = data.subject;
    if (data.description !== undefined) template.description = data.description;
    if (data.category) template.category = data.category;
    if (data.status) template.status = data.status;
    if (data.htmlContent) template.htmlContent = data.htmlContent;
    if (data.variables) template.variables = data.variables;
    
    const saved = await this.emailTemplatesRepository.save(template);
    this.logger.log(`Template ${id} (${saved.name}) updated successfully. HTML length: ${saved.htmlContent.length}`);
    
    // Verify it was saved
    const verified = await this.findOne(id);
    this.logger.log(`Verification: Template ${id} HTML length in DB: ${verified.htmlContent.length}`);
    
    return saved;
  }

  async delete(id: string): Promise<void> {
    const template = await this.findOne(id);
    await this.emailTemplatesRepository.remove(template);
    this.logger.log(`Template ${id} deleted successfully`);
  }

  async getActiveTemplate(name: string): Promise<EmailTemplate | null> {
    return this.emailTemplatesRepository.findOne({
      where: { name, status: TemplateStatus.ACTIVE },
    });
  }
}

