const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const WebSocket = require('ws');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const WS_PORT = process.env.WS_PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:8080',
    credentials: true
}));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/channels', require('./routes/channels'));
app.use('/api/conversations', require('./routes/conversations'));
app.use('/api/ai', require('./routes/ai'));

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('❌ Error:', err.stack);
    res.status(500).json({ 
        error: 'Something went wrong!',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start HTTP server
app.listen(PORT, () => {
    console.log(`🚀 MTS10 Backend server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

// WebSocket server
const wss = new WebSocket.Server({ port: WS_PORT });
console.log(`🔌 WebSocket server running on ws://localhost:${WS_PORT}`);

const connectedClients = new Map();

wss.on('connection', (ws, req) => {
    console.log('🔗 New WebSocket connection from:', req.socket.remoteAddress);
    
    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            handleWebSocketMessage(ws, data);
        } catch (error) {
            console.error('❌ WebSocket message error:', error);
        }
    });
    
    ws.on('close', () => {
        console.log('🔌 WebSocket connection closed');
        // Remove client from connected clients
        for (const [clientId, client] of connectedClients.entries()) {
            if (client.ws === ws) {
                connectedClients.delete(clientId);
                break;
            }
        }
    });

    ws.on('error', (error) => {
        console.error('❌ WebSocket error:', error);
    });
});

function handleWebSocketMessage(ws, data) {
    switch (data.type) {
        case 'auth':
            authenticateWebSocketClient(ws, data.token);
            break;
        case 'join_channel':
            joinChannel(ws, data.channel);
            break;
        case 'ping':
            ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
            break;
        default:
            console.log('❓ Unknown WebSocket message type:', data.type);
    }
}

function authenticateWebSocketClient(ws, token) {
    try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        
        const clientId = decoded.userId;
        connectedClients.set(clientId, { ws, user: decoded });
        
        ws.send(JSON.stringify({ 
            type: 'auth_success', 
            message: 'Authenticated successfully' 
        }));
        
        console.log(`✅ WebSocket client authenticated: ${decoded.email}`);
        
    } catch (error) {
        ws.send(JSON.stringify({ 
            type: 'auth_error', 
            message: 'Authentication failed' 
        }));
        console.error('❌ WebSocket auth failed:', error.message);
    }
}

function joinChannel(ws, channel) {
    // In a real app, you'd manage channel subscriptions here
    console.log(`📺 Client joined channel: ${channel}`);
}

// Broadcast message to all connected clients
function broadcastMessage(message) {
    const messageStr = JSON.stringify(message);
    connectedClients.forEach((client) => {
        if (client.ws.readyState === WebSocket.OPEN) {
            client.ws.send(messageStr);
        }
    });
}

// Export for use in other modules
module.exports = { app, broadcastMessage };