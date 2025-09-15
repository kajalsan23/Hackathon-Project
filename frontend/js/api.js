class APIClient {
    constructor() {
        this.baseURL = 'http://localhost:3000/api'; // ← Make sure this matches backend
        this.token = localStorage.getItem('auth_token');
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': this.token ? `Bearer ${this.token}` : ''
            },
            ...options
        };

        try {
            console.log('🌐 API Request:', url, config); // Debug log
            const response = await fetch(url, config);
            
            if (!response.ok) {
                console.error('❌ API Error:', response.status, response.statusText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('✅ API Response:', data); // Debug log
            return data;
        } catch (error) {
            console.error('❌ API request failed:', error);
            throw error;
        }
    }

    // Authentication APIs
    async login(credentials) {
        console.log('🔑 Attempting login:', credentials.email);
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
        
        if (response.token) {
            this.token = response.token;
            localStorage.setItem('auth_token', response.token);
            console.log('✅ Login token saved');
        }
        
        return response;
    }
    
    // ... rest of the methods
}