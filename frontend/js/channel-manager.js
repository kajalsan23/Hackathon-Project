// Channel Management System
class ChannelManager {
    constructor() {
        this.currentChannel = 'chat';
        this.conversations = {};
        this.channelConfigs = {
            chat: {
                title: "💬 Live Chat with customer_john_doe",
                subtitle: "Active since 2:34 PM • Response time: 45s",
                action: "Transfer"
            },
            email: {
                title: "📧 Email Support - Billing Issue",
                subtitle: "Sarah Customer • Priority: High • SLA: 4 hours",
                action: "Forward"
            },
            social: {
                title: "📱 Social Media - Twitter Support",
                subtitle: "@TechUser2024 • Public mention • 25 min ago",
                action: "Escalate"
            },
            voice: {
                title: "📞 Voice Call - Technical Support",
                subtitle: "John Smith • Duration: 03:45 • Call ID: #VC789",
                action: "Transfer"
            },
            web: {
                title: "🌐 Web Form - API Integration Help",
                subtitle: "Mike Johnson • Technical Support • 1 hour ago",
                action: "Create Ticket"
            }
        };
    }

    async initialize() {
        this.setupEventListeners();
        await this.loadInitialData();
        this.startCallTimer();
    }

    setupEventListeners() {
        // WebSocket events
        window.addEventListener('newMessage', (event) => {
            this.handleNewMessage(event.detail);
        });

        window.addEventListener('channelUpdate', (event) => {
            this.handleChannelUpdate(event.detail);
        });
    }

    async loadInitialData() {
        // Load initial chat conversation
        this.conversations.chat = [
            {
                sender: 'customer',
                text: "I ordered a replacement part last week and it still hasn't arrived. My order number is #12345.",
                timestamp: new Date()
            }
        ];
        
        this.renderConversation();
        await this.analyzeConversation();
    }

    switchChannel(channelId) {
        if (!this.channelConfigs[channelId]) {
            console.error('Invalid channel:', channelId);
            return;
        }

        this.currentChannel = channelId;
        this.updateChannelUI(channelId);
        this.updateChannelMetrics(channelId);
        this.renderConversation();
        
        // Clear notification badge for current channel
        this.updateNotificationBadge(channelId, 0);
    }

    updateChannelUI(channelId) {
        // Update active tab
        document.querySelectorAll('.channel-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.getElementById(`tab-${channelId}`).classList.add('active');

        // Show/hide interfaces
        document.querySelectorAll('[id$="-interface"]').forEach(interface => {
            interface.classList.add('hidden');
        });
        document.getElementById(`${channelId}-interface`).classList.remove('hidden');

        // Update header
        const config = this.channelConfigs[channelId];
        document.getElementById('channel-title').textContent = config.title;
        document.getElementById('channel-subtitle').textContent = config.subtitle;
        document.getElementById('channel-action').textContent = config.action;
    }

    updateChannelMetrics(channelId) {
        const metricsMap = {
            chat: { avgResponse: "45s", queue: "#2", load: "Medium" },
            email: { avgResponse: "2.3h", queue: "#5", load: "High" },
            social: { avgResponse: "12m", queue: "#1", load: "Low" },
            voice: { avgResponse: "Live", queue: "Active", load: "Medium" },
            web: { avgResponse: "1.5h", queue: "#3", load: "Medium" }
        };

        const metrics = metricsMap[channelId];
        const metricsDiv = document.getElementById('channel-metrics').querySelector('.bg-blue-50');
        
        metricsDiv.innerHTML = `
            <div class="flex justify-between">
                <span>Avg Response Time:</span>
                <span class="font-semibold">${metrics.avgResponse}</span>
            </div>
            <div class="flex justify-between">
                <span>Queue Position:</span>
                <span class="font-semibold">${metrics.queue}</span>
            </div>
            <div class="flex justify-between">
                <span>Channel Load:</span>
                <span class="font-semibold text-yellow-600">${metrics.load}</span>
            </div>
        `;
    }

    renderConversation() {
        const chatWindow = document.getElementById('chat-window');
        chatWindow.innerHTML = '';

        const channelConversation = this.conversations[this.currentChannel] || [];

        channelConversation.forEach(msg => {
            const messageWrapper = document.createElement('div');
            messageWrapper.className = `flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`;

            const messageDiv = document.createElement('div');
            messageDiv.className = `chat-bubble ${msg.sender === 'agent' ? 'agent-bubble' : 'customer-bubble'}`;
            messageDiv.textContent = msg.text;

            messageWrapper.appendChild(messageDiv);
            chatWindow.appendChild(messageWrapper);
        });

        // Auto-scroll to bottom
        chatWindow.scrollTop = chatWindow.scrollHeight;
    }

    async analyzeConversation() {
        const channelConversation = this.conversations[this.currentChannel] || [];
        
        if (channelConversation.length === 0) {
            return;
        }

        const conversationText = channelConversation
            .map(m => `${m.sender}: ${m.text}`)
            .join('\n');

        try {
            // Show loading state
            this.updateAssistPanel({
                sentiment: "Analyzing...",
                confidence: "--",
                suggestedReplies: [],
                knowledgeAssist: [],
                nextBestAction: "Please wait..."
            });

            const analysis = await apiClient.analyzeConversation(conversationText, this.currentChannel);
            this.updateAssistPanel(analysis);
        } catch (error) {
            console.error('Analysis failed:', error);
            this.updateAssistPanel({
                sentiment: "Analysis failed",
                confidence: "--",
                suggestedReplies: ["How can I help you today?"],
                knowledgeAssist: ["General FAQ"],
                nextBestAction: "Manual analysis required"
            });
        }
    }

    updateAssistPanel(data) {
        // Update sentiment
        const sentimentText = typeof data.sentiment === 'object' 
            ? `${this.getSentimentEmoji(data.sentiment.emotion)} ${data.sentiment.emotion}`
            : data.sentiment;
        
        document.getElementById('sentiment').textContent = sentimentText;
        
        // Update confidence
        const confidence = typeof data.sentiment === 'object' 
            ? Math.round(data.sentiment.confidence * 100) + '%'
            : data.confidence || '--';
        
        document.getElementById('sentiment-confidence').textContent = confidence;

        // Update next best action
        document.getElementById('next-action').textContent = data.nextBestAction;

        // Update suggested replies
        const repliesContainer = document.getElementById('suggested-replies');
        repliesContainer.innerHTML = '';
        
        (data.suggestedReplies || []).forEach(reply => {
            const button = document.createElement('button');
            button.className = 'w-full text-left bg-blue-50 hover:bg-blue-100 text-blue-800 p-3 rounded-lg border border-blue-200 text-sm transition-colors';
            button.textContent = reply;
            button.onclick = () => this.useReply(reply);
            repliesContainer.appendChild(button);
        });

        // Update knowledge assist
        const knowledgeContainer = document.getElementById('knowledge-assist');
        knowledgeContainer.innerHTML = '';
        
        (data.knowledgeAssist || []).forEach(topic => {
            const li = document.createElement('li');
            li.className = 'bg-gray-100 p-2 rounded-lg text-sm text-gray-700 flex items-center gap-2 cursor-pointer hover:bg-gray-200 transition-colors';
            li.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg> 
                ${topic}
            `;
            knowledgeContainer.appendChild(li);
        });
    }

    getSentimentEmoji(emotion) {
        const emojiMap = {
            'frustrated': '😠',
            'angry': '😡',
            'satisfied': '😊',
            'happy': '😃',
            'neutral': '😐',
            'confused': '🤔',
            'excited': '🤩'
        };
        return emojiMap[emotion] || '😐';
    }

    useReply(reply) {
        const input = this.getActiveInput();
        if (input) {
            input.value = reply;
            input.focus();
        }
    }

    getActiveInput() {
        const inputMap = {
            chat: 'message-input',
            email: 'email-input',
            social: 'social-input',
            voice: 'voice-notes',
            web: 'web-response'
        };
        return document.getElementById(inputMap[this.currentChannel]);
    }

    updateNotificationBadge(channelId, count) {
        const badge = document.getElementById(`badge-${channelId}`);
        if (badge) {
            badge.textContent = count;
            badge.classList.toggle('hidden', count === 0);
        }
    }

    handleNewMessage(data) {
        const { channelId, message } = data;
        
        if (!this.conversations[channelId]) {
            this.conversations[channelId] = [];
        }
        
        this.conversations[channelId].push(message);
        
        // Update notification if not current channel
        if (channelId !== this.currentChannel) {
            const currentBadge = document.getElementById(`badge-${channelId}`);
            const currentCount = parseInt(currentBadge.textContent) || 0;
            this.updateNotificationBadge(channelId, currentCount + 1);
        } else {
            // Re-render if current channel
            this.renderConversation();
            this.analyzeConversation();
        }
    }

    handleChannelUpdate(data) {
        const { channelId, metrics } = data;
        if (channelId === this.currentChannel) {
            this.updateChannelMetrics(channelId);
        }
    }

    startCallTimer() {
        // Update call duration for voice channel
        let duration = 225; // 3:45 in seconds
        setInterval(() => {
            duration++;
            const minutes = Math.floor(duration / 60);
            const seconds = duration % 60;
            const durationElement = document.getElementById('call-duration');
            if (durationElement) {
                durationElement.textContent = `Duration: ${minutes}:${seconds.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }
}

// Create global channel manager instance
const channelManager = new ChannelManager();