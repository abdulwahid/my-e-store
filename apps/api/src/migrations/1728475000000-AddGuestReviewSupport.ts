import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddGuestReviewSupport1728475000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add email and phone columns to reviews table for guest reviews
    await queryRunner.query(`
      ALTER TABLE reviews 
      ADD COLUMN customer_email VARCHAR(255),
      ADD COLUMN customer_phone VARCHAR(50)
    `);

    // Make user_id nullable since guests won't have user accounts
    await queryRunner.query(`
      ALTER TABLE reviews 
      MODIFY COLUMN user_id VARCHAR(36) NULL
    `);

    // Add index on email for faster lookups
    await queryRunner.query(`
      CREATE INDEX idx_reviews_customer_email ON reviews(customer_email)
    `);

    // Note: We keep the existing user_id index for authenticated users
    // Uniqueness will be enforced in application logic since we need 
    // to check either user_id OR email, which is complex for DB constraints
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove the added columns and constraints
    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_reviews_customer_email ON reviews
    `);

    await queryRunner.query(`
      ALTER TABLE reviews 
      DROP COLUMN customer_phone,
      DROP COLUMN customer_email
    `);

    await queryRunner.query(`
      ALTER TABLE reviews 
      MODIFY COLUMN user_id VARCHAR(36) NOT NULL
    `);
  }
}

