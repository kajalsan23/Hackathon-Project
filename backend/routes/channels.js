const express = require('express');
const router = express.Router();

// Mock channels data
const channels = [
    {
        id: 'chat',
        name: 'Live Chat',
        icon: '💬',
        active: true,
        unreadCount: 3,
        avgResponseTime: '45s',
        queueLength: 2,
        activeAgents: 5
    },
    {
        id: 'email',
        name: 'Email Support',
        icon: '📧',
        active: true,
        unreadCount: 7,
        avgResponseTime: '2.3h',
        queueLength: 5,
        activeAgents: 3
    },
    {
        id: 'social',
        name: 'Social Media',
        icon: '📱',
        active: true,
        unreadCount: 2,
        avgResponseTime: '12m',
        queueLength: 1,
        activeAgents: 2
    },
    {
        id: 'voice',
        name: 'Voice Call',
        icon: '📞',
        active: true,
        unreadCount: 0,
        avgResponseTime: 'Live',
        queueLength: 0,
        activeAgents: 4
    },
    {
        id: 'web',
        name: 'Web Form',
        icon: '🌐',
        active: true,
        unreadCount: 5,
        avgResponseTime: '1.5h',
        queueLength: 3,
        activeAgents: 2
    }
];

// Get all channels
router.get('/', (req, res) => {
    try {
        res.json(channels);
    } catch (error) {
        console.error('❌ Get channels error:', error);
        res.status(500).json({ error: 'Failed to fetch channels' });
    }
});

// Get specific channel
router.get('/:channelId', (req, res) => {
    try {
        const { channelId } = req.params;
        const channel = channels.find(c => c.id === channelId);
        
        if (!channel) {
            return res.status(404).json({ error: 'Channel not found' });
        }
        
        res.json(channel);
    } catch (error) {
        console.error('❌ Get channel error:', error);
        res.status(500).json({ error: 'Failed to fetch channel' });
    }
});

// Get channel conversations
router.get('/:channelId/conversations', (req, res) => {
    try {
        const { channelId } = req.params;
        
        // Mock conversations data
        const mockConversations = {
            chat: [
                {
                    id: 'conv_chat_1',
                    customerId: 'cust_001',
                    customerName: 'John Doe',
                    status: 'active',
                    lastMessage: {
                        text: "I haven't received my order yet",
                        timestamp: new Date(),
                        sender: 'customer'
                    },
                    unreadCount: 1
                }
            ],
            email: [
                {
                    id: 'conv_email_1',
                    customerId: 'cust_002',
                    customerName: 'Sarah Customer',
                    status: 'pending',
                    lastMessage: {
                        text: "Billing issue - duplicate charge",
                        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
                        sender: 'customer'
                    },
                    unreadCount: 3
                }
            ],
            social: [
                {
                    id: 'conv_social_1',
                    customerId: 'cust_003',
                    customerName: '@TechUser2024',
                    status: 'active',
                    lastMessage: {
                        text: "Software update broke my workflow",
                        timestamp: new Date(Date.now() - 25 * 60 * 1000), // 25 minutes ago
                        sender: 'customer'
                    },
                    unreadCount: 1
                }
            ],
            voice: [],
            web: [
                {
                    id: 'conv_web_1',
                    customerId: 'cust_004',
                    customerName: 'Mike Johnson',
                    status: 'pending',
                    lastMessage: {
                        text: "API integration authentication issues",
                        timestamp: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
                        sender: 'customer'
                    },
                    unreadCount: 1
                }
            ]
        };
        
        const conversations = mockConversations[channelId] || [];
        res.json(conversations);
        
    } catch (error) {
        console.error('❌ Get conversations error:', error);
        res.status(500).json({ error: 'Failed to fetch conversations' });
    }
});

// Get channel metrics
router.get('/:channelId/metrics', (req, res) => {
    try {
        const { channelId } = req.params;
        const channel = channels.find(c => c.id === channelId);
        
        if (!channel) {
            return res.status(404).json({ error: 'Channel not found' });
        }
        
        const metrics = {
            avgResponseTime: channel.avgResponseTime,
            queueLength: channel.queueLength,
            activeAgents: channel.activeAgents,
            unreadCount: channel.unreadCount,
            load: channel.queueLength > 3 ? 'high' : channel.queueLength > 1 ? 'medium' : 'low'
        };
        
        res.json(metrics);
        
    } catch (error) {
        console.error('❌ Get metrics error:', error);
        res.status(500).json({ error: 'Failed to fetch metrics' });
    }
});

module.exports = router;