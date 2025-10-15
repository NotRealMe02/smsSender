const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'davinci_admin_2025';

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database initialization
const db = new sqlite3.Database('./credits.db', (err) => {
    if (err) {
        console.error('❌ Error opening database:', err.message);
    } else {
        console.log('✅ Connected to SQLite database');
        initDatabase();
    }
});

function initDatabase() {
    // Create users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id TEXT UNIQUE NOT NULL,
        credits REAL DEFAULT 0.0,
        sms_count INTEGER DEFAULT 0,
        last_active DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create transactions table for audit trail
    db.run(`CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id TEXT NOT NULL,
        type TEXT NOT NULL,
        amount REAL NOT NULL,
        reason TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        admin_action BOOLEAN DEFAULT 0
    )`);

    console.log('✅ Database tables initialized');
}

// API Routes

// Get credit balance for a device
app.get('/api/credits/:deviceId', (req, res) => {
    const { deviceId } = req.params;
    
    db.get('SELECT * FROM users WHERE device_id = ?', [deviceId], (err, row) => {
        if (err) {
            console.error('❌ Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (!row) {
            return res.status(404).json({ error: 'Device not found' });
        }

        // Update last active
        db.run('UPDATE users SET last_active = CURRENT_TIMESTAMP WHERE device_id = ?', [deviceId]);
        
        res.json({
            device_id: row.device_id,
            credits: row.credits,
            sms_count: row.sms_count,
            status: row.status,
            last_active: row.last_active
        });
    });
});

// Register new device
app.post('/api/register', (req, res) => {
    const { device_id, credits = 0.0, status = 'active' } = req.body;
    
    if (!device_id) {
        return res.status(400).json({ error: 'Device ID is required' });
    }
    
    db.run('INSERT OR IGNORE INTO users (device_id, credits, status) VALUES (?, ?, ?)', 
        [device_id, credits, status], function(err) {
        if (err) {
            console.error('❌ Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (this.changes > 0) {
            console.log(`✅ New device registered: ${device_id}`);
            
            // Log transaction
            db.run('INSERT INTO transactions (device_id, type, amount, reason) VALUES (?, ?, ?, ?)',
                [device_id, 'register', credits, 'Device registration']);
                
            res.status(201).json({ 
                message: 'Device registered successfully',
                device_id,
                credits 
            });
        } else {
            res.json({ 
                message: 'Device already exists',
                device_id 
            });
        }
    });
});

// Add credits (Admin function)
app.post('/api/credits/:deviceId', (req, res) => {
    const { deviceId } = req.params;
    const { credits, reason = 'Admin addition', admin_key } = req.body;
    
    // Simple admin authentication - In production, use proper JWT tokens
    if (admin_key !== ADMIN_KEY) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    if (typeof credits !== 'number' || credits <= 0) {
        return res.status(400).json({ error: 'Invalid credit amount' });
    }
    
    db.get('SELECT credits FROM users WHERE device_id = ?', [deviceId], (err, row) => {
        if (err) {
            console.error('❌ Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (!row) {
            return res.status(404).json({ error: 'Device not found' });
        }
        
        const newCredits = row.credits + credits;
        
        db.run('UPDATE users SET credits = ?, last_active = CURRENT_TIMESTAMP WHERE device_id = ?',
            [newCredits, deviceId], function(err) {
            if (err) {
                console.error('❌ Database error:', err);
                return res.status(500).json({ error: 'Database error' });
            }
            
            // Log transaction
            db.run('INSERT INTO transactions (device_id, type, amount, reason, admin_action) VALUES (?, ?, ?, ?, ?)',
                [deviceId, 'credit', credits, reason, 1]);
            
            console.log(`💰 Credits added: ${credits}€ to ${deviceId} (Total: ${newCredits}€)`);
            
            res.json({
                message: 'Credits added successfully',
                device_id: deviceId,
                credits_added: credits,
                total_credits: newCredits
            });
        });
    });
});

// Deduct credits (SMS sending)
app.post('/api/deduct/:deviceId', (req, res) => {
    const { deviceId } = req.params;
    const { amount, sms_count = 1, reason = 'SMS sending' } = req.body;
    
    if (typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({ error: 'Invalid deduction amount' });
    }
    
    db.get('SELECT credits, sms_count FROM users WHERE device_id = ?', [deviceId], (err, row) => {
        if (err) {
            console.error('❌ Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (!row) {
            return res.status(404).json({ error: 'Device not found' });
        }
        
        if (row.credits < amount) {
            return res.status(400).json({ 
                error: 'Insufficient credits',
                available: row.credits,
                required: amount
            });
        }
        
        const newCredits = row.credits - amount;
        const newSmsCount = row.sms_count + sms_count;
        
        db.run('UPDATE users SET credits = ?, sms_count = ?, last_active = CURRENT_TIMESTAMP WHERE device_id = ?',
            [newCredits, newSmsCount, deviceId], function(err) {
            if (err) {
                console.error('❌ Database error:', err);
                return res.status(500).json({ error: 'Database error' });
            }
            
            // Log transaction
            db.run('INSERT INTO transactions (device_id, type, amount, reason) VALUES (?, ?, ?, ?)',
                [deviceId, 'debit', -amount, reason]);
            
            res.json({
                message: 'Credits deducted successfully',
                device_id: deviceId,
                credits_deducted: amount,
                remaining_credits: newCredits,
                total_sms: newSmsCount
            });
        });
    });
});

// Get all users (Admin function)
app.get('/api/admin/users', (req, res) => {
    const { admin_key } = req.query;
    
    if (admin_key !== ADMIN_KEY) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    db.all('SELECT * FROM users ORDER BY last_active DESC', (err, rows) => {
        if (err) {
            console.error('❌ Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        res.json({
            users: rows,
            total_users: rows.length,
            total_credits: rows.reduce((sum, user) => sum + user.credits, 0),
            total_sms: rows.reduce((sum, user) => sum + user.sms_count, 0)
        });
    });
});

// Get transactions (Admin function)
app.get('/api/admin/transactions', (req, res) => {
    const { admin_key, device_id } = req.query;
    
    if (admin_key !== ADMIN_KEY) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    let query = 'SELECT * FROM transactions';
    let params = [];
    
    if (device_id) {
        query += ' WHERE device_id = ?';
        params = [device_id];
    }
    
    query += ' ORDER BY timestamp DESC LIMIT 100';
    
    db.all(query, params, (err, rows) => {
        if (err) {
            console.error('❌ Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        res.json({ transactions: rows });
    });
});

// Bulk operations (Admin function)
app.post('/api/admin/bulk', (req, res) => {
    const { admin_key, action, amount, target = 'active' } = req.body;
    
    if (admin_key !== ADMIN_KEY) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    if (action === 'add_credits' && amount > 0) {
        let query = 'UPDATE users SET credits = credits + ?';
        let params = [amount];
        
        if (target === 'active') {
            query += ' WHERE status = ?';
            params.push('active');
        }
        
        db.run(query, params, function(err) {
            if (err) {
                console.error('❌ Database error:', err);
                return res.status(500).json({ error: 'Database error' });
            }
            
            console.log(`💰 Bulk credit addition: ${amount}€ to ${this.changes} users`);
            
            res.json({
                message: `Added ${amount}€ to ${this.changes} users`,
                affected_users: this.changes
            });
        });
    } else if (action === 'reset_credits') {
        let query = 'UPDATE users SET credits = 0';
        let params = [];
        
        if (target === 'active') {
            query += ' WHERE status = ?';
            params.push('active');
        }
        
        db.run(query, params, function(err) {
            if (err) {
                console.error('❌ Database error:', err);
                return res.status(500).json({ error: 'Database error' });
            }
            
            console.log(`🔄 Bulk credit reset: ${this.changes} users`);
            
            res.json({
                message: `Reset credits for ${this.changes} users`,
                affected_users: this.changes
            });
        });
    } else {
        res.status(400).json({ error: 'Invalid bulk action' });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'DaVinci SMS Credit Gateway'
    });
});

// Serve admin panel
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Error handling
app.use((err, req, res, next) => {
    console.error('❌ Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 DaVinci SMS Credit Gateway running on port ${PORT}`);
    console.log(`📱 Admin panel: http://localhost:${PORT}`);
    console.log(`🔑 Admin key: ${ADMIN_KEY}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🔄 Shutting down gracefully...');
    db.close((err) => {
        if (err) {
            console.error('❌ Error closing database:', err.message);
        } else {
            console.log('✅ Database connection closed');
        }
        process.exit(0);
    });
});