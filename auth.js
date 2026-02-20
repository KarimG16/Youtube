// Authentication system using localStorage

// Initialize users storage
function initStorage() {
    if (!localStorage.getItem('zakube_users')) {
        localStorage.setItem('zakube_users', JSON.stringify([]));
    }
    if (!localStorage.getItem('zakube_videos')) {
        localStorage.setItem('zakube_videos', JSON.stringify([]));
    }
}

// Get all users
function getUsers() {
    return JSON.parse(localStorage.getItem('zakube_users') || '[]');
}

// Save user
function saveUser(user) {
    const users = getUsers();
    users.push(user);
    localStorage.setItem('zakube_users', JSON.stringify(users));
}

// Find user by email
function findUserByEmail(email) {
    const users = getUsers();
    return users.find(u => u.email === email);
}

// Get current user
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('zakube_current_user') || 'null');
}

// Set current user
function setCurrentUser(user) {
    if (user) {
        localStorage.setItem('zakube_current_user', JSON.stringify(user));
    } else {
        localStorage.removeItem('zakube_current_user');
    }
}

// Register handler
if (document.getElementById('registerForm')) {
    document.getElementById('registerForm').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        const errorMsg = document.getElementById('errorMessage');
        const successMsg = document.getElementById('successMessage');
        
        // Hide previous messages
        errorMsg.classList.remove('show');
        successMsg.classList.remove('show');
        
        // Validation
        if (password !== confirmPassword) {
            errorMsg.textContent = 'Passwords do not match';
            errorMsg.classList.add('show');
            return;
        }
        
        if (password.length < 6) {
            errorMsg.textContent = 'Password must be at least 6 characters';
            errorMsg.classList.add('show');
            return;
        }
        
        initStorage();
        
        // Check if user already exists
        if (findUserByEmail(email)) {
            errorMsg.textContent = 'An account with this email already exists';
            errorMsg.classList.add('show');
            return;
        }
        
        // Create user
        const user = {
            id: Date.now().toString(),
            username,
            email,
            password, // In production, this should be hashed
            createdAt: new Date().toISOString()
        };
        
        saveUser(user);
        
        successMsg.textContent = 'Account created successfully! Redirecting...';
        successMsg.classList.add('show');
        
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    });
}

// Login handler
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        
        const errorMsg = document.getElementById('errorMessage');
        
        errorMsg.classList.remove('show');
        
        initStorage();
        
        const user = findUserByEmail(email);
        
        if (!user || user.password !== password) {
            errorMsg.textContent = 'Invalid email or password';
            errorMsg.classList.add('show');
            return;
        }
        
        // Set current user
        setCurrentUser(user);
        
        // Redirect to home
        window.location.href = 'index.html';
    });
}

// Logout function
function logout() {
    setCurrentUser(null);
    window.location.href = 'login.html';
}

// Update username function
function updateUsername(oldUsername, newUsername) {
    // Update in users array
    const users = getUsers();
    let updated = false;
    
    users.forEach(user => {
        if (user.username === oldUsername) {
            user.username = newUsername;
            updated = true;
        }
    });
    
    if (updated) {
        localStorage.setItem('zakube_users', JSON.stringify(users));
        
        // Update current user if logged in
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.username === oldUsername) {
            currentUser.username = newUsername;
            setCurrentUser(currentUser);
        }
        
        // Update videos with this channel name
        const videos = JSON.parse(localStorage.getItem('zakube_videos') || '[]');
        videos.forEach(video => {
            if (video.channel === oldUsername) {
                video.channel = newUsername;
            }
        });
        localStorage.setItem('zakube_videos', JSON.stringify(videos));
        
        return true;
    }
    
    return false;
}

// Auto-update Midnight to Karim on page load (only if auth.js is loaded standalone)
if (typeof updateMidnightToKarim === 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        if (typeof updateUsername !== 'undefined') {
            updateUsername('Midnight', 'Karim');
        }
    });
}

