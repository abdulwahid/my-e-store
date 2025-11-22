const { execSync } = require('child_process');

console.log('🌱 Starting database seeding...');

try {
  // Run the seed script
  execSync('npx tsx src/lib/seed.ts', { stdio: 'inherit' });
} catch (error) {
  console.error('❌ Seeding failed:', error.message);
  process.exit(1);
}
