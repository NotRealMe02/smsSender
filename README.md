# 📱 DaVinci's SMS Sender - Credit Gateway System

Complete credit management system for DaVinci's SMS Sender Android app with web-based admin panel.

## 🏗️ System Architecture

```
📱 Android App (Client)
    ↕️ HTTPS API calls
🌐 Credit Gateway Server (Node.js + SQLite)
    ↕️ Admin Interface
💻 Web Admin Panel (HTML + JavaScript)
```

## 🚀 Quick Start

### 1. Server Setup

```bash
# Navigate to server directory
cd "C:\Users\Administrator\Desktop\Android sender\credit_gateway_server"

# Install dependencies
npm install

# Start the server
npm start
```

Server will run on: `http://localhost:3000`
Admin Panel: `http://localhost:3000`

### 2. Android App Configuration

The app automatically syncs with the credit server:
- **API Endpoint**: `https://davinci-credits.herokuapp.com/api`
- **Device Registration**: Automatic on first launch
- **Credit Sync**: Every time app loads + credit operations

## 🔧 Admin Panel Features

### 📊 Real-Time Dashboard
- Total users count
- Total credits in system
- Total SMS sent
- Revenue generated (€0.08 per SMS)

### 💰 Credit Management
- **Add Credits**: Individual user credit top-ups
- **Device Lookup**: Check user balance and history
- **Bulk Operations**: Add credits to all active users
- **Credit Reset**: Reset all user balances

### 👥 User Management
- View all registered devices
- Real-time status tracking
- Last active timestamps
- Quick credit addition buttons (+€5, +€10, +€25)

## 🔑 Admin Authentication

**Default Admin Key**: `davinci_admin_2025`

Change this in `server.js`:
```javascript
if (admin_key !== 'YOUR_NEW_ADMIN_KEY') {
    return res.status(401).json({ error: 'Unauthorized' });
}
```

## 📡 API Endpoints

### Public Endpoints (Android App)
- `GET /api/credits/:deviceId` - Get user credits
- `POST /api/register` - Register new device
- `POST /api/deduct/:deviceId` - Deduct credits (SMS sending)

### Admin Endpoints (Web Panel)
- `GET /api/admin/users?admin_key=xxx` - Get all users
- `POST /api/credits/:deviceId` - Add credits (admin)
- `POST /api/admin/bulk` - Bulk operations
- `GET /api/admin/transactions?admin_key=xxx` - Transaction history

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id TEXT UNIQUE NOT NULL,
    credits REAL DEFAULT 0.0,
    sms_count INTEGER DEFAULT 0,
    last_active DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Transactions Table
```sql
CREATE TABLE transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id TEXT NOT NULL,
    type TEXT NOT NULL,
    amount REAL NOT NULL,
    reason TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    admin_action BOOLEAN DEFAULT 0
);
```

## 💳 Credit System Flow

### 1. User Registration
1. Android app gets unique device ID
2. App calls `/api/register` with device ID
3. Server creates user record with 0 credits
4. User appears in admin panel

### 2. Credit Addition (Admin)
1. Admin opens web panel (`http://localhost:3000`)
2. Enters device ID and credit amount
3. Server updates user balance
4. Transaction logged for audit trail

### 3. SMS Sending (Credit Deduction)
1. User selects contacts and message
2. App checks if sufficient credits available
3. If yes, SMS sent and credits deducted automatically
4. Balance updated in real-time

### 4. Credit Synchronization
- App syncs credits on startup
- Server pushes credit updates to device
- Real-time balance updates in UI

## 🌐 Production Deployment

### Option 1: Heroku
```bash
# Install Heroku CLI
npm install -g heroku

# Login and create app
heroku login
heroku create davinci-credits

# Deploy
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

### Option 2: VPS/Cloud Server
```bash
# Install Node.js on your server
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Upload files and install
scp -r credit_gateway_server user@yourserver.com:/var/www/
ssh user@yourserver.com
cd /var/www/credit_gateway_server
npm install

# Run with PM2 (process manager)
npm install -g pm2
pm2 start server.js --name "davinci-credits"
pm2 startup
pm2 save
```

### Option 3: Ngrok (Testing)
```bash
# Install ngrok
npm install -g ngrok

# Start server
npm start

# In another terminal, create public tunnel
ngrok http 3000
```
Copy the HTTPS URL to update Android app API endpoint.

## 🔒 Security Features

- **Admin Key Authentication**: All admin operations require valid key
- **Device ID Validation**: Prevents unauthorized access
- **Transaction Logging**: Complete audit trail of all operations
- **Input Sanitization**: Prevents SQL injection and XSS
- **HTTPS Support**: Secure data transmission
- **Rate Limiting**: Prevents API abuse (can be added)

## 📊 Monitoring & Analytics

### Transaction Types
- `register` - New device registration
- `credit` - Admin credit addition
- `debit` - SMS sending (credit deduction)
- `adjustment` - Balance corrections

### Key Metrics
- Daily/Monthly SMS volume
- Revenue per device
- Credit usage patterns
- Active user retention

## 🛠️ Customization Options

### Credit Pricing
Change SMS cost in Android app:
```java
private static final double SMS_COST = 0.08; // €0.08 per SMS
```

### Credit Management
Credits can only be added through the admin panel - no in-app purchases available. Users must contact admin for credit top-ups.

### Admin Panel Styling
Edit `public/admin.html` CSS section to customize appearance.

## 🔧 Troubleshooting

### Common Issues

1. **App can't connect to server**
   - Check server is running on correct port
   - Verify API URL in Android app
   - Check firewall settings

2. **Admin panel shows "Unauthorized"**
   - Verify admin key in web panel
   - Check server logs for authentication errors

3. **Credits not syncing**
   - Check internet connection on device
   - Verify API endpoints are accessible
   - Check server logs for sync errors

### Debug Mode
Enable debug logging in server:
```javascript
// Add to server.js
app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`, req.body);
    next();
});
```

## 📱 Android App Integration

The credit system is fully integrated into the Android app:

### Key Features
- **Automatic Registration**: Device auto-registers on first launch
- **Real-time Balance**: Credits display updates immediately
- **Pre-send Validation**: Checks credits before sending SMS
- **Cost Calculation**: Multi-part SMS cost calculated accurately
- **Sync on Startup**: Credits sync from server each app launch

### UI Elements
- Credit balance display (Gateway mode only)
- Buy credits dialog with preset packages
- Insufficient credits warning
- Real-time balance updates

## 🎯 Revenue Management

### Pricing Strategy
- **Base Rate**: €0.08 per SMS
- **Multipart SMS**: Each 160-char segment = 1 SMS cost
- **Minimum Purchase**: €5.00 (62 SMS)
- **Volume Discounts**: Can be implemented in admin panel

### Payment Integration
Credits are managed manually through admin panel only. Users contact @DaVinci08 on Telegram for credit purchases. No automated payment integration to prevent unauthorized credit additions.

## 📈 Scaling Considerations

### Database Optimization
- Add indexes for frequent queries
- Implement connection pooling
- Consider PostgreSQL for large scale

### Server Performance
- Use Redis for caching
- Implement load balancing
- Add CDN for static assets
- Monitor with tools like New Relic

### Security Enhancements
- JWT token authentication
- API rate limiting
- Request validation middleware
- Encrypted database fields

## 📞 Support & Contact

For technical support or custom implementations:
- **Telegram**: @DaVinci08
- **Email**: Available in app
- **GitHub**: Repository issues

---

## 🏁 Final Setup Checklist

- [ ] Server running on port 3000
- [ ] Admin panel accessible at localhost:3000
- [ ] Admin key configured and tested
- [ ] Android app built with credit system
- [ ] API endpoints tested
- [ ] Database created and accessible
- [ ] First test user registered
- [ ] Credit addition/deduction working
- [ ] Transaction logging verified

**Your complete credit management system is now ready! 🎉**