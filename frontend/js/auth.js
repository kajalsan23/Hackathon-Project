// // Authentication Logic for Login Page
// document.addEventListener('DOMContentLoaded', function() {
//     // Check if already logged in
//     const token = localStorage.getItem('auth_token');
//     if (token) {
//         // Redirect to main app
//         window.location.href = '/index.html';
//         return;
//     }

//     // Setup login form
//     const loginForm = document.getElementById('loginForm');
//     const loginBtn = document.getElementById('loginBtn');
//     const errorDiv = document.getElementById('errorMessage');

//     document.getElementById('loginForm').addEventListener('submit', async (e) => {
//         e.preventDefault();
        
//         const email = document.getElementById('email').value;
//         const password = document.getElementById('password').value;
        
//         // TEMPORARY BYPASS FOR TESTING
//         if ((email === 'agent@mts10.com' && password === 'agent123') ||
//             (email === 'admin@mts10.com' && password === 'admin123')) {
            
//             // Create fake token
//             const fakeToken = 'fake_token_for_testing';
//             localStorage.setItem('auth_token', fakeToken);
            
//             console.log('✅ Bypass login successful');
//             window.location.href = '/index.html';
//             return;
//         }
    
//     // loginForm.addEventListener('submit', async (e) => {
//     //     e.preventDefault();
        
//     //     // const email = document.getElementById('email').value;
//     //     // const password = document.getElementById('password').value;

//     //     const email = "admin@mts10.com";
//     //     const password = "admin123";
        
//     //     // Show loading state
//     //     loginBtn.textContent = 'Signing in...';
//     //     loginBtn.disabled = true;
//     //     errorDiv.classList.add('hidden');
        
//     //     try {
//     //         // Create temporary API client for login
//     //         const tempApiClient = new APIClient();
//     //         const response = await tempApiClient.login({ email, password });
            
//     //         console.log('✅ Login successful:', response.user);
            
//     //         // Redirect based on user role
//     //         if (response.user.role === 'admin') {
//     //             window.location.href = '/admin.html';
//     //         } else {
//     //             window.location.href = '/index.html';
//     //         }
            
//         // } catch (error) {
//         //     console.error('❌ Login failed:', error);
//         //     errorDiv.textContent = 'Invalid email or password';
//         //     errorDiv.classList.remove('hidden');
//         // } finally {
//         //     loginBtn.textContent = 'Sign In';
//         //     loginBtn.disabled = false;
//         // }
//     });
// });

// // Demo login function
// function demoLogin(type) {
//     if (type === 'agent') {
//         document.getElementById('email').value = 'agent@mts10.com';
//         document.getElementById('password').value = 'agent123';
//     } else if (type === 'admin') {
//         document.getElementById('email').value = 'admin@mts10.com';
//         document.getElementById('password').value = 'admin123';
//     }
// }



const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const router = express.Router();

// Fixed Mock users with correct password hashes
const users = [
    {
        id: '1',
        email: 'agent@mts10.com',
        password: bcrypt.hashSync('agent123', 10), // This creates correct hash
        name: 'Agent Smith',
        role: 'agent',
        department: 'Customer Support',
        active: true
    },
    {
        id: '2',
        email: 'admin@mts10.com',
        password: bcrypt.hashSync('admin123', 10), // This creates correct hash
        name: 'Admin User',
        role: 'admin',
        department: 'Management',
        active: true
    }
];

// Login endpoint
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        console.log('🔑 Login attempt:', email); // Debug log
        
        // Validate input
        if (!email || !password) {
            console.log('❌ Missing email or password');
            return res.status(400).json({ 
                error: 'Email and password are required' 
            });
        }
        
        // Find user
        const user = users.find(u => u.email === email && u.active);
        if (!user) {
            console.log('❌ User not found:', email);
            return res.status(401).json({ 
                error: 'Invalid credentials' 
            });
        }
        
        // Verify password
        console.log('🔍 Checking password for:', email);
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (!isValidPassword) {
            console.log('❌ Invalid password for:', email);
            return res.status(401).json({ 
                error: 'Invalid credentials' 
            });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { 
                userId: user.id, 
                email: user.email, 
                role: user.role 
            },
            process.env.JWT_SECRET || 'mts10_super_secret_key_change_this_in_production_2024',
            { expiresIn: '24h' }
        );
        
        // Log successful login
        console.log(`✅ Login successful: ${user.email} (${user.role})`);
        
        res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                department: user.department
            },
            expiresIn: 24 * 60 * 60 * 1000
        });
        
    } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).json({ 
            error: 'Internal server error' 
        });
    }
});

// Get current user
router.get('/me', authenticateToken, (req, res) => {
    const user = users.find(u => u.id === req.user.userId);
    if (!user) {
        return res.status(404).json({ 
            error: 'User not found' 
        });
    }
    
    res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department
    });
});

// Logout endpoint
router.post('/logout', authenticateToken, (req, res) => {
    console.log(`👋 Logout: ${req.user.email}`);
    res.json({ 
        success: true,
        message: 'Logged out successfully'
    });
});

// Middleware to authenticate JWT token
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ 
            error: 'Access token required' 
        });
    }
    
    jwt.verify(token, process.env.JWT_SECRET || 'mts10_super_secret_key_change_this_in_production_2024', (err, user) => {
        if (err) {
            return res.status(403).json({ 
                error: 'Invalid or expired token' 
            });
        }
        req.user = user;
        next();
    });
}

module.exports = router;