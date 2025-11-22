# Multi-Vendor Ecommerce Platform

A complete, production-ready multi-vendor ecommerce platform built with Next.js, NestJS, TypeORM, and MySQL.

## 🏗️ Architecture

- **Frontend**: Next.js 14 with App Router (single app with route groups)
- **Backend**: NestJS REST API with TypeORM
- **Database**: MySQL with row-level vendor isolation
- **Auth**: JWT with RBAC (Super Admin, Vendor Owner, Customer)
- **Storage**: Local file storage for media uploads
- **Search**: Meilisearch for product search
- **Cache/Queue**: Redis with BullMQ for background jobs
- **Payments**: Stripe integration with webhooks

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- npm

### 1. Clone and Install

```bash
git clone <repository-url>
cd my-store
npm install
```

### 2. Environment Setup

Copy the environment example and configure:

```bash
cp env.example .env
```

Update the following in your `.env`:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=user
DB_PASSWORD=password
DB_DATABASE=multivendor

# Auth
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Email
RESEND_API_KEY=your_resend_api_key
```

### 3. Start Services

Start the infrastructure services:

```bash
npm run docker:up
```

This starts:
- MySQL (port 3306)
- Redis (port 6379) 
- Meilisearch (port 7700)
- MailHog (port 8025)

### 4. Database Setup

Run migrations and seed data:

```bash
# Wait for database to be ready
sleep 10

# Run migrations and seed
npm run db:migrate
npm run db:seed
```

### 5. Start Development

Start both API and web applications:

```bash
npm run dev
```

- API: http://localhost:3001
- Web: http://localhost:3000

## 👥 Test Accounts

After seeding, use these accounts:

- **Super Admin**: admin@example.com / Admin@123
- **Vendor Owner**: vendor@example.com / Vendor@123  
- **Customer**: customer@example.com / Customer@123

## 🗂️ Project Structure

```
my-store/
├── apps/
│   ├── api/           # NestJS API with TypeORM
│   └── web/           # Next.js Frontend
├── packages/
│   ├── ui/            # Shared React components
│   ├── types/         # Shared TypeScript types
│   └── config/        # Shared configurations
└── docker-compose.yml # Local development services
```

## 🔐 Authentication & Authorization

### Roles

- **SUPER_ADMIN**: Platform management, vendor approval, global settings
- **VENDOR_OWNER**: Vendor-scoped product/order management  
- **CUSTOMER**: Shopping, account management

### Route Protection

- `/admin/*` - Super Admin only
- `/vendor/*` - Vendor Owner only
- `/account/*` - Authenticated users

### API Security

- JWT tokens with HTTP-only cookies
- Row-level vendor isolation via `vendorId`
- RBAC guards on all endpoints
- Rate limiting and request validation

## 📦 Key Features

### For Customers
- Product browsing with search and filters
- Shopping cart with session persistence
- Secure checkout with Stripe
- Order tracking and history
- Product reviews and ratings

### For Vendor Owners  
- Product and inventory management
- Order fulfillment workflow
- Sales analytics dashboard
- Local image upload and management
- Coupon creation and management

### For Super Admins
- Vendor onboarding and management
- Global category management
- Platform analytics and metrics
- User management
- Global discount management

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev              # Start both API and web
npm run dev:api         # Start API only
npm run dev:web         # Start web only

# Database
npm run db:migrate      # Run TypeORM migrations
npm run db:seed         # Seed database

# Docker
npm run docker:up       # Start services
npm run docker:down     # Stop services

# Testing
npm run test            # Run all tests
npm run test:e2e        # Run E2E tests

# Code Quality
npm run lint            # Lint all packages
npm run format          # Format code
```

### Adding New Features

1. **API Endpoints**: Add to relevant module in `apps/api/src/`
2. **Frontend Pages**: Add to route groups in `apps/web/app/`
3. **Shared Types**: Update `packages/types/`
4. **UI Components**: Add to `packages/ui/`

### Database Changes

1. Create entities in `apps/api/src/entities/`
2. Generate migration: `cd apps/api && npm run migration:generate -- src/database/migrations/YourMigrationName`
3. Run migration: `npm run db:migrate`
4. Update seed data: `apps/api/src/database/seeds/`

## 🧪 Testing

### API Testing
```bash
cd apps/api
npm run test        # Unit tests
npm run test:e2e    # Integration tests
```

### Frontend Testing  
```bash
cd apps/web
npm run test        # Component tests
npm run test:e2e    # Playwright E2E tests
```

## 📁 File Upload

Images are stored locally in the `uploads/` directory and served statically via the API server. Upload endpoint handles file validation, resizing, and organization by vendor.

## 📈 Production Deployment

### Environment Variables

Ensure all production environment variables are set:

- `NODE_ENV=production`
- Database connection parameters
- `REDIS_HOST` (production Redis)
- Production Stripe keys
- Email service API keys

### Database Migration

Run migrations on production:

```bash
cd apps/api
npm run migration:run
```

## 🔧 Configuration

### Stripe Webhooks

Set up webhooks in Stripe Dashboard:
- Endpoint: `https://your-api-domain.com/webhooks/stripe`
- Events: `payment_intent.succeeded`, `payment_intent.payment_failed`

### File Storage

Configure upload directory and file size limits in environment variables.

### Email Templates

Customize email templates in `apps/api/src/emails/templates/`

## 📚 API Endpoints

Key API endpoints:

- `POST /auth/login` - User authentication
- `GET /store/products` - Product search and listing
- `POST /cart/add` - Add items to cart
- `POST /orders` - Place order
- `POST /vendor/products` - Create product (vendor)
- `GET /admin/vendors` - Manage vendors (admin)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For questions and support:
- Review the database entities in `apps/api/src/entities/`
- Check the API routes in controller files
- Open an issue on GitHub

---

Built with ❤️ using Next.js, NestJS, TypeORM, and modern web technologies.