// Get video ID from URL
function getVideoIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('v');
}

// Get current user
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('zakube_current_user') || 'null');
}

// Get all videos
function getAllVideos() {
    return JSON.parse(localStorage.getItem('zakube_videos') || '[]');
}

// Save videos
function saveVideos(videos) {
    localStorage.setItem('zakube_videos', JSON.stringify(videos));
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

// Handle like/dislike
function handleLike(videoId) {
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

    saveVideos(videos);
    loadVideo(videoId);
}

function handleDislike(videoId) {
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

    saveVideos(videos);
    loadVideo(videoId);
}

// Check authentication and update UI
function checkAuth() {
    const currentUser = getCurrentUser();
    const uploadBtn = document.getElementById('uploadBtn');
    const profileBtn = document.getElementById('profileBtn');
    const loginBtn = document.getElementById('loginBtn');
    
    if (currentUser) {
        if (uploadBtn) uploadBtn.style.display = 'flex';
        if (profileBtn) profileBtn.style.display = 'flex';
        if (loginBtn) loginBtn.style.display = 'none';
        
        if (uploadBtn) {
            uploadBtn.addEventListener('click', () => {
                window.location.href = 'upload.html';
            });
        }
        
        if (profileBtn) {
            profileBtn.addEventListener('click', () => {
                if (confirm('Do you want to logout?')) {
                    localStorage.removeItem('zakube_current_user');
                    window.location.href = 'index.html';
                }
            });
        }
    } else {
        if (uploadBtn) uploadBtn.style.display = 'none';
        if (profileBtn) profileBtn.style.display = 'none';
        if (loginBtn) loginBtn.style.display = 'block';
    }
}

// Load and display video
function loadVideo(videoId) {
    const videos = getAllVideos();
    const video = videos.find(v => v.id === videoId);
    
    if (!video) {
        document.getElementById('videoContent').innerHTML = `
            <div class="empty-state">
                <span class="material-icons">error_outline</span>
                <p>Video not found</p>
                <a href="index.html" style="color: #4285f4; margin-top: 16px; display: inline-block;">Go back home</a>
            </div>
        `;
        return;
    }

    // Increment views
    const videoIndex = videos.findIndex(v => v.id === videoId);
    if (videoIndex !== -1) {
        videos[videoIndex].views = (videos[videoIndex].views || 0) + 1;
        saveVideos(videos);
    }

    const currentUser = getCurrentUser();
    const isLiked = currentUser && video.likedBy && video.likedBy.includes(currentUser.id);
    const isDisliked = currentUser && video.dislikedBy && video.dislikedBy.includes(currentUser.id);

    const videoContent = `
        <div class="video-player-wrapper">
            <video class="video-player" controls>
                <source src="${video.videoData}" type="${video.videoType || 'video/mp4'}">
                Your browser does not support the video tag.
            </video>
        </div>
        
        <div class="video-info-section">
            <h1 class="video-title-large">${video.title}</h1>
            
            <div class="video-meta-section">
                <div class="video-stats">
                    <div class="video-stat">
                        <span>${formatViews(video.views || 0)} views</span>
                    </div>
                    <div class="video-stat">
                        <span>${formatTimeAgo(video.createdAt)}</span>
                    </div>
                </div>
                
                <div class="action-buttons">
                    <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="handleLike('${video.id}')">
                        <span class="material-icons">thumb_up</span>
                        <span>${video.likes || 0}</span>
                    </button>
                    <button class="action-btn ${isDisliked ? 'disliked' : ''}" onclick="handleDislike('${video.id}')">
                        <span class="material-icons">thumb_down</span>
                        <span>${video.dislikes || 0}</span>
                    </button>
                </div>
            </div>
            
            <div class="channel-info">
                <div class="channel-avatar-large">${video.channel.charAt(0).toUpperCase()}</div>
                <div class="channel-details">
                    <h3>${video.channel}</h3>
                    <p>Channel</p>
                </div>
            </div>
            
            ${video.description ? `
            <div class="video-description">
                <p>${video.description}</p>
            </div>
            ` : ''}
        </div>
    `;

    document.getElementById('videoContent').innerHTML = videoContent;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    
    const videoId = getVideoIdFromURL();
    if (videoId) {
        loadVideo(videoId);
    } else {
        document.getElementById('videoContent').innerHTML = `
            <div class="empty-state">
                <span class="material-icons">error_outline</span>
                <p>No video specified</p>
                <a href="index.html" style="color: #4285f4; margin-top: 16px; display: inline-block;">Go back home</a>
            </div>
        `;
    }
});


