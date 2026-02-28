#!/bin/bash
# KidCode Server Setup Script
# Run this on Tencent Cloud server (175.178.96.118) as root
# Usage: bash setup-server.sh

set -e

echo "🚀 Setting up KidCode server..."

# Update system
apt-get update -y && apt-get upgrade -y

# Install Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs

# Install PM2 (process manager)
npm install -g pm2

# Install Nginx
apt-get install -y nginx

# Create app directory
mkdir -p /var/www/kidcode

echo "✅ Server dependencies installed!"
echo "Next steps:"
echo "1. Upload backend code: scp -r backend/ root@175.178.96.118:/var/www/kidcode/"
echo "2. Run: cd /var/www/kidcode/backend && npm install"
echo "3. Create .env file from .env.example"
echo "4. Run: pm2 start server.js --name kidcode-api"
echo "5. Configure Nginx (see nginx.conf)"
