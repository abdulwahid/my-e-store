#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}    🎯 Super Admin Creation Script${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check if backend is running
if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo -e "${YELLOW}⚠️  Backend is running on port 3001. Stopping it temporarily...${NC}"
    pkill -f "nest start"
    sleep 2
    RESTART_BACKEND=true
fi

# Run the super admin creation script
echo -e "${GREEN}🚀 Creating super admin...${NC}"
echo ""

npm run create-super-admin

# Check if successful
if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}✅ Super Admin Created Successfully!${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "${BLUE}📋 Default Credentials:${NC}"
    echo -e "   📧 Email:    ${GREEN}admin@bazario.com${NC}"
    echo -e "   🔑 Password: ${GREEN}SuperAdmin123!${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  IMPORTANT: Change the password after first login!${NC}"
    echo ""
    echo -e "${BLUE}🌐 Admin Login URL:${NC}"
    echo -e "   ${GREEN}http://localhost:3000/admin/login${NC}"
    echo ""
else
    echo ""
    echo -e "${RED}❌ Failed to create super admin${NC}"
    echo -e "${YELLOW}Check the error messages above${NC}"
    exit 1
fi

# Restart backend if it was running
if [ "$RESTART_BACKEND" = true ]; then
    echo -e "${BLUE}🔄 Restarting backend...${NC}"
    npm run start:dev &
    echo -e "${GREEN}✅ Backend restarted${NC}"
fi

echo ""
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

