import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateEmailTemplatesTable1730000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum types for PostgreSQL
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE template_category AS ENUM ('orders', 'payments', 'vendors', 'inventory', 'reviews');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE template_status AS ENUM ('active', 'draft');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Create table with PostgreSQL syntax
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS email_templates (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        subject VARCHAR(500) NOT NULL,
        description TEXT,
        category template_category DEFAULT 'orders',
        status template_status DEFAULT 'draft',
        "htmlContent" TEXT NOT NULL,
        variables JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create indexes
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_template_name ON email_templates(name);
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_template_status ON email_templates(status);
    `);

    // Insert default order confirmation template
    await queryRunner.query(`
      INSERT INTO email_templates (id, name, subject, description, category, status, "htmlContent", variables)
      VALUES (
        'order-confirmation',
        'Order Confirmation',
        '✅ Order Confirmed - {{orderNumber}} | Bazario',
        'Sent to customers when their order is successfully placed',
        'orders',
        'active',
        '<!-- This template is managed in emails.service.ts -->',
        '["{{orderNumber}}", "{{customerName}}", "{{customerEmail}}", "{{orderTotal}}", "{{orderDate}}", "{{trackingUrl}}"]'::json
      )
      ON CONFLICT (id) DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS email_templates`);
  }
}

