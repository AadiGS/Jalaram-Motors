#!/bin/bash

# Network Access Setup Script for CarStore
# This script helps configure network access for the admin panel and frontend

echo "🌐 CarStore Network Access Setup"
echo "================================"
echo ""

# Get hostname
HOSTNAME=$(hostname)
echo "✅ Your hostname: $HOSTNAME"

# Try to get IP address (may not work in sandbox)
echo ""
echo "📍 Finding your network IP address..."
echo ""
echo "Run this command to find your IP:"
echo "   ifconfig | grep 'inet ' | grep -v 127.0.0.1"
echo ""
echo "Or on macOS, check: System Preferences → Network"
echo ""

# Instructions
echo "📝 Setup Instructions:"
echo "====================="
echo ""
echo "1. Create admin/.env.local file with:"
echo "   NEXT_PUBLIC_API_URL=http://YOUR_IP:3001/api"
echo ""
echo "2. Create frontend/.env.local file with:"
echo "   NEXT_PUBLIC_API_URL=http://YOUR_IP:3001/api"
echo ""
echo "3. Replace YOUR_IP with either:"
echo "   - Your network IP (e.g., 192.168.1.100)"
echo "   - Your hostname: $HOSTNAME"
echo ""
echo "Example for hostname:"
echo "   NEXT_PUBLIC_API_URL=http://$HOSTNAME:3001/api"
echo ""
echo "4. Restart all services:"
echo "   - Backend: cd backend && npm run dev"
echo "   - Admin: cd admin && npm run dev"
echo "   - Frontend: cd frontend && npm run dev"
echo ""
echo "5. Access from other devices:"
echo "   - Admin Panel: http://YOUR_IP:3000"
echo "   - Frontend: http://YOUR_IP:3002"
echo ""
echo "✅ Changes already applied:"
echo "   ✓ Logout now redirects to login page"
echo "   ✓ Backend listens on 0.0.0.0 (all interfaces)"
echo "   ✓ CORS configured for network access"
echo ""
echo "📖 For detailed instructions, see NETWORK_SETUP.md"
echo ""

