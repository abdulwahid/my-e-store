import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddProductApprovalFields1234567890123 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'products',
      new TableColumn({
        name: 'is_approved',
        type: 'boolean',
        default: false,
      }),
    );

    await queryRunner.addColumn(
      'products',
      new TableColumn({
        name: 'approved_at',
        type: 'timestamp',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'products',
      new TableColumn({
        name: 'approved_by',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'products',
      new TableColumn({
        name: 'rejection_reason',
        type: 'text',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('products', 'rejection_reason');
    await queryRunner.dropColumn('products', 'approved_by');
    await queryRunner.dropColumn('products', 'approved_at');
    await queryRunner.dropColumn('products', 'is_approved');
  }
}


