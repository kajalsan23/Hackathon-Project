const express = require('express');
const router = express.Router();

// Mock conversations storage
const conversations = new Map();
const messages = new Map();

// Get conversation by ID
router.get('/:conversationId', (req, res) => {
    try {
        const { conversationId } = req.params;
        const conversation = conversations.get(conversationId);
        
        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }
        
        res.json(conversation);
    } catch (error) {
        console.error('❌ Get conversation error:', error);
        res.status(500).json({ error: 'Failed to fetch conversation' });
    }
});

// Get conversation history
router.get('/:conversationId/history', (req, res) => {
    try {
        const { conversationId } = req.params;
        const conversationMessages = messages.get(conversationId) || [];
        
        res.json({
            conversationId,
            messages: conversationMessages
        });
    } catch (error) {
        console.error('❌ Get conversation history error:', error);
        res.status(500).json({ error: 'Failed to fetch conversation history' });
    }
});

// Send message in conversation
router.post('/:conversationId/messages', (req, res) => {
    try {
        const { conversationId } = req.params;
        const { text, channel, metadata = {} } = req.body;
        
        if (!text || !channel) {
            return res.status(400).json({ 
                error: 'Text and channel are required' 
            });
        }
        
        const message = {
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            conversationId,
            sender: 'agent',
            text,
            channel,
            metadata,
            timestamp: new Date()
        };
        
        // Store message
        if (!messages.has(conversationId)) {
            messages.set(conversationId, []);
        }
        messages.get(conversationId).push(message);
        
        // Broadcast to WebSocket clients (if needed)
        const { broadcastMessage } = require('../server');
        broadcastMessage({
            type: 'new_message',
            channelId: channel,
            conversationId,
            message
        });
        
        console.log(`💬 Message sent in ${channel}: ${text.substring(0, 50)}...`);
        
        res.json({
            messageId: message.id,
            timestamp: message.timestamp,
            success: true
        });
        
    } catch (error) {
        console.error('❌ Send message error:', error);
        res.status(500).json({ error: 'Failed to send message' });
    }
});

// Update conversation status
router.put('/:conversationId/status', (req, res) => {
    try {
        const { conversationId } = req.params;
        const { status } = req.body;
        
        const validStatuses = ['active', 'pending', 'resolved', 'closed'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ 
                error: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
            });
        }
        
        let conversation = conversations.get(conversationId);
        if (!conversation) {
            conversation = {
                id: conversationId,
                status: 'active',
                createdAt: new Date(),
                updatedAt: new Date()
            };
        }
        
        conversation.status = status;
        conversation.updatedAt = new Date();
        conversations.set(conversationId, conversation);
        
        console.log(`📝 Conversation ${conversationId} status updated to: ${status}`);
        
        res.json({
            success: true,
            conversation
        });
        
    } catch (error) {
        console.error('❌ Update conversation status error:', error);
        res.status(500).json({ error: 'Failed to update conversation status' });
    }
});

module.exports = router;