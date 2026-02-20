// Authentication check
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('zakube_current_user') || 'null');
}

function initStorage() {
    if (!localStorage.getItem('zakube_videos')) {
        localStorage.setItem('zakube_videos', JSON.stringify([]));
    }
}

// Get all videos from storage
function getAllVideos() {
    initStorage();
    const videos = JSON.parse(localStorage.getItem('zakube_videos') || '[]');
    // Initialize like/dislike arrays if they don't exist
    return videos.map(video => {
        if (!video.likedBy) video.likedBy = [];
        if (!video.dislikedBy) video.dislikedBy = [];
        if (!video.likes) video.likes = 0;
        if (!video.dislikes) video.dislikes = 0;
        return video;
    });
}

// Filter videos by category
function getVideosByCategory(category) {
    const videos = getAllVideos();
    if (category === 'all') {
        return videos;
    }
    return videos.filter(v => v.category === category);
}

// User library data
const userLibrary = {
    history: [],
    playlists: [],
    watchLater: [],
    liked: [],
    yourVideos: [],
    downloads: []
};

// Current state
let currentPage = 'home';
let currentCategory = 'all';
let currentVideos = [];

// DOM Elements
const menuBtn = document.getElementById('menuBtn');
const sidebar = document.getElementById('sidebar');
const navItems = document.querySelectorAll('.nav-item');
const filterChips = document.querySelectorAll('.filter-chip');
const videoGrid = document.getElementById('videoGrid');
const pageTitle = document.getElementById('pageTitle');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const uploadBtn = document.getElementById('uploadBtn');
const profileBtn = document.getElementById('profileBtn');
const loginBtn = document.getElementById('loginBtn');
const yourVideosNav = document.getElementById('yourVideosNav');
const downloadsNav = document.getElementById('downloadsNav');

// Update Midnight username to Karim
function updateMidnightToKarim() {
    let updated = false;
    
    // Update in users array
    const users = JSON.parse(localStorage.getItem('zakube_users') || '[]');
    users.forEach(user => {
        if (user.username === 'Midnight') {
            user.username = 'Karim';
            updated = true;
        }
    });
    
    if (updated) {
        localStorage.setItem('zakube_users', JSON.stringify(users));
    }
    
    // Update current user if logged in
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.username === 'Midnight') {
        currentUser.username = 'Karim';
        localStorage.setItem('zakube_current_user', JSON.stringify(currentUser));
        updated = true;
    }
    
    // Update videos with this channel name
    const videos = getAllVideos();
    let videosUpdated = false;
    videos.forEach(video => {
        if (video.channel === 'Midnight') {
            video.channel = 'Karim';
            videosUpdated = true;
        }
    });
    
    if (videosUpdated) {
        localStorage.setItem('zakube_videos', JSON.stringify(videos));
        updated = true;
    }
    
    return updated;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initStorage();
    updateMidnightToKarim(); // Update username before loading
    checkAuth();
    loadVideos();
    setupEventListeners();
});

// Check authentication and update UI
function checkAuth() {
    const currentUser = getCurrentUser();
    
    if (currentUser) {
        // User is logged in
        uploadBtn.style.display = 'flex';
        profileBtn.style.display = 'flex';
        loginBtn.style.display = 'none';
        yourVideosNav.style.display = 'flex';
        downloadsNav.style.display = 'flex';
        
        // Load user's videos
        loadUserVideos(currentUser.id);
    } else {
        // User is not logged in
        uploadBtn.style.display = 'none';
        profileBtn.style.display = 'none';
        loginBtn.style.display = 'block';
        yourVideosNav.style.display = 'none';
        downloadsNav.style.display = 'none';
    }
}

// Load user's videos
function loadUserVideos(userId) {
    const videos = getAllVideos();
    userLibrary.yourVideos = videos.filter(v => v.channelId === userId);
}

// Load videos
function loadVideos() {
    if (currentPage === 'home' || currentPage === 'explore') {
        currentVideos = getVideosByCategory(currentCategory);
    } else if (currentPage === 'your-videos') {
        const currentUser = getCurrentUser();
        if (currentUser) {
            currentVideos = userLibrary.yourVideos || [];
        } else {
            currentVideos = [];
        }
    } else {
        currentVideos = userLibrary[currentPage] || [];
    }
    
    renderVideos(currentVideos);
}

// Event Listeners
function setupEventListeners() {
    // Menu toggle
    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }

    // Upload button
    if (uploadBtn) {
        uploadBtn.addEventListener('click', () => {
            const currentUser = getCurrentUser();
            if (currentUser) {
                window.location.href = 'upload.html';
            } else {
                window.location.href = 'login.html';
            }
        });
    }

    // Profile button
    if (profileBtn) {
        profileBtn.addEventListener('click', () => {
            const currentUser = getCurrentUser();
            if (currentUser) {
                if (confirm('Do you want to logout?')) {
                    localStorage.removeItem('zakube_current_user');
                    window.location.reload();
                }
            }
        });
    }

    // Navigation items
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all items
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked item
            item.classList.add('active');
            
            // Handle page navigation
            const page = item.dataset.page;
            const category = item.dataset.category;
            
            if (page) {
                handlePageNavigation(page);
            } else if (category) {
                handleCategoryNavigation(category);
            }
        });
    });

    // Filter chips
    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            // Remove active class from all chips
            filterChips.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked chip
            chip.classList.add('active');
            
            const category = chip.dataset.category;
            handleCategoryFilter(category);
        });
    });

    // Search form
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = searchInput.value.trim();
            if (query) {
                handleSearch(query);
            }
        });
    }
}

// Handle page navigation
function handlePageNavigation(page) {
    currentPage = page;
    
    // Check if user needs to be logged in
    const protectedPages = ['your-videos', 'history', 'playlists', 'watch-later', 'liked', 'downloads'];
    if (protectedPages.includes(page)) {
        const currentUser = getCurrentUser();
        if (!currentUser) {
            alert('Please login to access this page');
            window.location.href = 'login.html';
            return;
        }
    }
    
    // Update page title
    const titles = {
        'home': 'Home',
        'explore': 'Explore',
        'shorts': 'Shorts',
        'subscriptions': 'Subscriptions',
        'library': 'Library',
        'history': 'History',
        'playlists': 'Playlists',
        'watch-later': 'Watch Later',
        'liked': 'Liked videos',
        'your-videos': 'Your videos',
        'downloads': 'Downloads'
    };
    
    pageTitle.textContent = titles[page] || 'Home';
    
    // Show/hide category filter based on page
    const categoryFilter = document.getElementById('categoryFilter');
    if (page === 'home' || page === 'explore') {
        categoryFilter.style.display = 'flex';
    } else {
        categoryFilter.style.display = 'none';
    }
    
    // Load appropriate videos
    loadVideos();
}

// Handle category navigation from sidebar
function handleCategoryNavigation(category) {
    currentCategory = category;
    currentPage = 'home';
    
    // Update filter chips
    filterChips.forEach(chip => {
        chip.classList.remove('active');
        if (chip.dataset.category === category) {
            chip.classList.add('active');
        }
    });
    
    // Update page title
    const categoryTitles = {
        'music': 'Music',
        'films': 'Films',
        'gaming': 'Gaming',
        'news': 'News',
        'sport': 'Sport',
        'podcasts': 'Podcasts'
    };
    
    pageTitle.textContent = categoryTitles[category] || 'Home';
    
    // Load videos
    currentVideos = getVideosByCategory(category);
    renderVideos(currentVideos);
}

// Handle category filter
function handleCategoryFilter(category) {
    currentCategory = category;
    
    if (category === 'all') {
        currentVideos = getVideosByCategory('all');
        pageTitle.textContent = 'Home';
    } else {
        currentVideos = getVideosByCategory(category);
        const categoryTitles = {
            'music': 'Music',
            'films': 'Films',
            'gaming': 'Gaming',
            'news': 'News',
            'sport': 'Sport',
            'podcasts': 'Podcasts'
        };
        pageTitle.textContent = categoryTitles[category] || 'Home';
    }
    
    renderVideos(currentVideos);
}

// Handle search
function handleSearch(query) {
    const allVideos = getAllVideos();
    const results = allVideos.filter(video => 
        video.title.toLowerCase().includes(query.toLowerCase()) ||
        video.channel.toLowerCase().includes(query.toLowerCase()) ||
        (video.description && video.description.toLowerCase().includes(query.toLowerCase()))
    );
    
    currentVideos = results;
    pageTitle.textContent = `Search results for "${query}"`;
    
    // Hide category filter on search
    document.getElementById('categoryFilter').style.display = 'none';
    
    renderVideos(currentVideos);
}

// Format time ago
function formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
}

// Format views
function formatViews(views) {
    if (views >= 1000000) {
        return (views / 1000000).toFixed(1) + 'M';
    }
    if (views >= 1000) {
        return (views / 1000).toFixed(1) + 'K';
    }
    return views.toString();
}

// Render videos
function renderVideos(videos) {
    if (!videoGrid) return;
    
    if (videos.length === 0) {
        videoGrid.innerHTML = `
            <div class="empty-state">
                <span class="material-icons">video_library</span>
                <p>No videos found</p>
                ${!getCurrentUser() ? '<p style="margin-top: 16px;"><a href="register.html" style="color: #4285f4;">Sign up</a> to start uploading videos!</p>' : ''}
            </div>
        `;
        return;
    }
    
    // Sort videos by creation date (newest first)
    videos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    videoGrid.innerHTML = videos.map(video => {
        const timeAgo = video.createdAt ? formatTimeAgo(video.createdAt) : video.time || 'Recently';
        const views = formatViews(video.views || 0);
        
        // Initialize like/dislike if not present
        if (!video.likedBy) video.likedBy = [];
        if (!video.dislikedBy) video.dislikedBy = [];
        if (!video.likes) video.likes = 0;
        if (!video.dislikes) video.dislikes = 0;
        
        return `
        <div class="video-card" data-video-id="${video.id}">
            <div class="video-thumbnail">
                ${video.videoData ? 
                    `<video style="width: 100%; height: 100%; object-fit: cover; border-radius: 12px;" muted>
                        <source src="${video.videoData}" type="${video.videoType || 'video/mp4'}">
                    </video>` :
                    `<span class="play-icon">${video.thumbnail || video.category.charAt(0).toUpperCase()}</span>`
                }
                <span class="video-duration">${video.duration}</span>
            </div>
            <div class="video-info">
                <div class="video-avatar">${video.channel.charAt(0).toUpperCase()}</div>
                <div class="video-details">
                    <h3 class="video-title">${video.title}</h3>
                    <p class="video-channel">${video.channel}</p>
                    <div class="video-meta">
                        <span>${views} views</span>
                        <span>•</span>
                        <span>${timeAgo}</span>
                    </div>
                </div>
            </div>
        </div>
        `;
    }).join('');
    
    // Add click handlers to video cards
    document.querySelectorAll('.video-card').forEach(card => {
        card.addEventListener('click', (e) => {
            // Don't navigate if clicking like/dislike buttons
            if (e.target.closest('.like-btn, .dislike-btn')) {
                return;
            }
            
            const videoId = card.dataset.videoId;
            // Navigate to video player page
            window.location.href = `video.html?v=${videoId}`;
        });
    });
    
    // Add like/dislike buttons to video cards
    document.querySelectorAll('.video-card').forEach(card => {
        const videoId = card.dataset.videoId;
        const video = videos.find(v => v.id === videoId);
        const currentUser = getCurrentUser();
        
        if (video) {
            const isLiked = currentUser && video.likedBy && video.likedBy.includes(currentUser.id);
            const isDisliked = currentUser && video.dislikedBy && video.dislikedBy.includes(currentUser.id);
            
            const likeDislikeHTML = `
                <div class="video-actions" style="display: flex; gap: 8px; margin-top: 8px; padding-top: 8px; border-top: 1px solid #303030;">
                    <button class="like-btn action-btn-small ${isLiked ? 'liked' : ''}" onclick="event.stopPropagation(); handleLikeCard('${videoId}')" style="display: flex; align-items: center; gap: 4px; padding: 4px 8px; background: #303030; border: none; border-radius: 4px; color: #fff; cursor: pointer; font-size: 12px;">
                        <span class="material-icons" style="font-size: 16px;">thumb_up</span>
                        <span>${video.likes || 0}</span>
                    </button>
                    <button class="dislike-btn action-btn-small ${isDisliked ? 'disliked' : ''}" onclick="event.stopPropagation(); handleDislikeCard('${videoId}')" style="display: flex; align-items: center; gap: 4px; padding: 4px 8px; background: #303030; border: none; border-radius: 4px; color: #fff; cursor: pointer; font-size: 12px;">
                        <span class="material-icons" style="font-size: 16px;">thumb_down</span>
                        <span>${video.dislikes || 0}</span>
                    </button>
                </div>
            `;
            
            const videoDetails = card.querySelector('.video-details');
            if (videoDetails) {
                videoDetails.insertAdjacentHTML('beforeend', likeDislikeHTML);
            }
        }
    });
}

// Handle like/dislike from video cards (make globally accessible)
window.handleLikeCard = function(videoId) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Please login to like videos');
        window.location.href = 'login.html';
        return;
    }

    const videos = getAllVideos();
    const videoIndex = videos.findIndex(v => v.id === videoId);
    
    if (videoIndex === -1) return;

    const video = videos[videoIndex];
    const userId = currentUser.id;
    
    // Initialize arrays if they don't exist
    if (!video.likedBy) video.likedBy = [];
    if (!video.dislikedBy) video.dislikedBy = [];
    if (!video.likes) video.likes = 0;
    if (!video.dislikes) video.dislikes = 0;

    const likedIndex = video.likedBy.indexOf(userId);
    const dislikedIndex = video.dislikedBy.indexOf(userId);

    if (likedIndex !== -1) {
        // Already liked, remove like
        video.likedBy.splice(likedIndex, 1);
        video.likes = Math.max(0, video.likes - 1);
    } else {
        // Add like
        video.likedBy.push(userId);
        video.likes = (video.likes || 0) + 1;
        
        // Remove dislike if exists
        if (dislikedIndex !== -1) {
            video.dislikedBy.splice(dislikedIndex, 1);
            video.dislikes = Math.max(0, video.dislikes - 1);
        }
    }

    localStorage.setItem('zakube_videos', JSON.stringify(videos));
    loadVideos(); // Reload videos to update UI
};

window.handleDislikeCard = function(videoId) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Please login to dislike videos');
        window.location.href = 'login.html';
        return;
    }

    const videos = getAllVideos();
    const videoIndex = videos.findIndex(v => v.id === videoId);
    
    if (videoIndex === -1) return;

    const video = videos[videoIndex];
    const userId = currentUser.id;
    
    // Initialize arrays if they don't exist
    if (!video.likedBy) video.likedBy = [];
    if (!video.dislikedBy) video.dislikedBy = [];
    if (!video.likes) video.likes = 0;
    if (!video.dislikes) video.dislikes = 0;

    const likedIndex = video.likedBy.indexOf(userId);
    const dislikedIndex = video.dislikedBy.indexOf(userId);

    if (dislikedIndex !== -1) {
        // Already disliked, remove dislike
        video.dislikedBy.splice(dislikedIndex, 1);
        video.dislikes = Math.max(0, video.dislikes - 1);
    } else {
        // Add dislike
        video.dislikedBy.push(userId);
        video.dislikes = (video.dislikes || 0) + 1;
        
        // Remove like if exists
        if (likedIndex !== -1) {
            video.likedBy.splice(likedIndex, 1);
            video.likes = Math.max(0, video.likes - 1);
        }
    }

    localStorage.setItem('zakube_videos', JSON.stringify(videos));
    loadVideos(); // Reload videos to update UI
};

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && sidebar) {
        if (!sidebar.contains(e.target) && !menuBtn.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    }
});
