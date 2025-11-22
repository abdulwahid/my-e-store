#!/bin/bash

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  🎯 Complete Setup: Tables + Super Admin${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Step 1: Check if tables exist
echo -e "${BLUE}📊 Step 1: Checking database tables...${NC}"
TABLE_COUNT=$(docker exec postgres psql -U postgres -d multivendor -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';" 2>/dev/null | xargs)

if [ "$TABLE_COUNT" -lt 5 ]; then
    echo -e "${YELLOW}⚠️  Tables not created yet. Starting backend to create them...${NC}"
    echo ""
    
    # Build first
    echo -e "${BLUE}🔨 Building project...${NC}"
    npm run build > /dev/null 2>&1
    
    # Start backend in background
    echo -e "${BLUE}🚀 Starting backend (this will create all tables)...${NC}"
    npm run start:dev > /tmp/backend.log 2>&1 &
    BACKEND_PID=$!
    
    # Wait for backend to start and create tables
    echo -e "${YELLOW}⏳ Waiting for tables to be created (30 seconds)...${NC}"
    sleep 30
    
    # Stop backend
    echo -e "${BLUE}🛑 Stopping backend...${NC}"
    kill $BACKEND_PID 2>/dev/null
    sleep 2
    
    # Check again
    TABLE_COUNT=$(docker exec postgres psql -U postgres -d multivendor -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';" 2>/dev/null | xargs)
    echo -e "${GREEN}✅ Tables created: $TABLE_COUNT tables${NC}"
else
    echo -e "${GREEN}✅ Tables already exist: $TABLE_COUNT tables${NC}"
fi

echo ""

# Step 2: Create super admin
echo -e "${BLUE}📊 Step 2: Creating super admin...${NC}"
npm run create-super-admin

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}✅ Setup Complete!${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "${BLUE}📋 Default Admin Credentials:${NC}"
    echo -e "   📧 Email:    ${GREEN}admin@bazario.com${NC}"
    echo -e "   🔑 Password: ${GREEN}SuperAdmin123!${NC}"
    echo ""
    echo -e "${BLUE}🌐 Login URL:${NC}"
    echo -e "   ${GREEN}http://localhost:3000/admin/login${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  IMPORTANT: Change password after first login!${NC}"
    echo ""
    echo -e "${BLUE}🚀 Start your backend now:${NC}"
    echo -e "   ${GREEN}npm run start:dev${NC}"
    echo ""
else
    echo ""
    echo -e "${RED}❌ Failed to create super admin${NC}"
    exit 1
fi

