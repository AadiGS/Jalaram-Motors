# Network Access Setup Guide

This guide will help you access the admin panel from other devices on your local network.

## ✅ Changes Applied

### 1. Logout Fix
- ✅ Logout now properly redirects to login page
- ✅ Clears all authentication data (token, refresh token, user info)

### 2. Network Access Fix
- ✅ Backend now listens on `0.0.0.0` (all network interfaces)
- ✅ CORS configured to allow all origins in development mode
- ✅ Proper CORS headers for authentication

## 🌐 How to Access from Other Devices

### Step 1: Find Your Server's IP Address

**On macOS:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**On Windows:**
```cmd
ipconfig
```
Look for "IPv4 Address" under your active network adapter.

**On Linux:**
```bash
hostname -I
```

**Example Output:**
```
192.168.1.100
```

### Step 2: Set Environment Variables

Create or update `.env.local` files in your frontend and admin directories:

**Admin Panel** (`admin/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://YOUR_IP:3001/api
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://YOUR_IP:3001/api
```

**Replace `YOUR_IP`** with your actual network IP (e.g., `192.168.1.100`)

### Step 3: Restart All Services

After updating the `.env.local` files, restart all services:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Admin Panel
cd admin
npm run dev

# Terminal 3 - Frontend
cd frontend
npm run dev
```

### Step 4: Access from Other Devices

From any device on the same network, open a browser and navigate to:

**Admin Panel:**
```
http://YOUR_IP:3000
```

**Frontend:**
```
http://YOUR_IP:3002
```

**API:**
```
http://YOUR_IP:3001
```

## 🔒 Security Notes

**⚠️ Important for Production:**

The current configuration allows **all origins** in development mode for easy network access. 

For production deployment:

1. Update `backend/src/config/app.config.ts` to specify exact allowed origins:
   ```typescript
   cors: {
     origins: [
       'https://yourdomain.com',
       'https://admin.yourdomain.com'
     ],
     credentials: true,
   }
   ```

2. Set `NODE_ENV=production` environment variable

3. Use proper domain names instead of IP addresses

4. Enable HTTPS/SSL certificates

## 🐛 Troubleshooting

### Issue: Cannot connect from other device

**Check:**
- ✅ Both devices are on the same network/WiFi
- ✅ Firewall is not blocking ports 3000, 3001, 3002
- ✅ `.env.local` files are configured correctly
- ✅ All services have been restarted after config changes

**On macOS, allow ports through firewall:**
```bash
# Allow Node.js through firewall
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --add /usr/local/bin/node
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --unblockapp /usr/local/bin/node
```

### Issue: CORS errors in browser console

**Solution:**
- Ensure backend is running with `NODE_ENV=development`
- Check that CORS configuration in `backend/src/main.ts` has `origin: true` for development
- Clear browser cache and cookies

### Issue: Authentication fails on network device

**Solution:**
- Make sure `NEXT_PUBLIC_API_URL` in `.env.local` uses the network IP, not `localhost`
- Cookies/localStorage might not work properly on IP addresses (use hostname if possible)
- Check browser developer console for specific errors

## 📱 Mobile Testing

To test on mobile devices:

1. Find your computer's IP address (e.g., `192.168.1.100`)
2. On your mobile device, connect to the **same WiFi network**
3. Open mobile browser and go to:
   - Admin: `http://192.168.1.100:3000`
   - Frontend: `http://192.168.1.100:3002`

## 🎯 Quick Test

After setup, test the connection:

```bash
# From another device, test if backend is accessible
curl http://YOUR_IP:3001/health

# Expected response:
# {"status":"ok","timestamp":"...","environment":"development","version":"1.0.0"}
```

## 💡 Tips

1. **Use hostname instead of IP** (if available):
   - macOS: `YOUR_COMPUTER_NAME.local` (e.g., `macbook.local`)
   - This avoids issues when your IP changes

2. **Static IP**: Consider setting a static IP for your development machine to avoid updating config when IP changes

3. **Development Domain**: Use `/etc/hosts` (or `C:\Windows\System32\drivers\etc\hosts` on Windows) to create a custom domain:
   ```
   192.168.1.100  mycarstore.local
   ```
   Then access via `http://mycarstore.local:3000`

## ✅ Verification Checklist

- [ ] Found server IP address
- [ ] Created `.env.local` in `admin/` directory
- [ ] Created `.env.local` in `frontend/` directory
- [ ] Updated `NEXT_PUBLIC_API_URL` with network IP
- [ ] Restarted all services (backend, admin, frontend)
- [ ] Tested access from another device
- [ ] Logout works and redirects to login
- [ ] Login works from network device
- [ ] Can browse products from network device

---

**Need Help?** Check the console logs for any error messages and verify all steps above.

