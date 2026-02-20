// Check if user is logged in
function checkAuth() {
    const currentUser = JSON.parse(localStorage.getItem('zakube_current_user') || 'null');
    if (!currentUser) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Logout function
function logout() {
    localStorage.removeItem('zakube_current_user');
    window.location.href = 'login.html';
}

// Convert file to base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Format duration from seconds
function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Get video duration
function getVideoDuration(videoFile) {
    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        
        video.onloadedmetadata = () => {
            window.URL.revokeObjectURL(video.src);
            resolve(video.duration);
        };
        
        video.onerror = reject;
        video.src = URL.createObjectURL(videoFile);
    });
}

// Initialize upload page
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth()) return;

    const uploadForm = document.getElementById('uploadForm');
    const message = document.getElementById('message');
    const videoFileInput = document.getElementById('videoFile');
    const videoPreview = document.getElementById('videoPreview');
    const previewVideo = document.getElementById('previewVideo');
    const videoInfo = document.getElementById('videoInfo');
    const durationInput = document.getElementById('duration');
    const uploadBtn = document.getElementById('uploadBtn');
    
    let selectedVideoFile = null;
    let videoDuration = null;

    // Handle video file selection
    videoFileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        
        if (!file) {
            videoPreview.style.display = 'none';
            durationInput.value = '';
            selectedVideoFile = null;
            videoDuration = null;
            uploadBtn.disabled = false;
            return;
        }

        // Check file size (10MB limit for demo)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            showMessage('File size exceeds 10MB limit. Please choose a smaller file.', 'error');
            videoFileInput.value = '';
            videoPreview.style.display = 'none';
            selectedVideoFile = null;
            return;
        }

        // Check file type
        if (!file.type.startsWith('video/')) {
            showMessage('Please select a valid video file.', 'error');
            videoFileInput.value = '';
            videoPreview.style.display = 'none';
            selectedVideoFile = null;
            return;
        }

        selectedVideoFile = file;
        uploadBtn.disabled = true;
        uploadBtn.textContent = 'Processing...';

        try {
            // Show preview
            const videoURL = URL.createObjectURL(file);
            previewVideo.src = videoURL;
            videoPreview.style.display = 'block';
            
            // Get duration
            videoDuration = await getVideoDuration(file);
            durationInput.value = formatDuration(videoDuration);
            
            // Show file info
            const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
            videoInfo.textContent = `File: ${file.name} (${fileSizeMB} MB) | Duration: ${formatDuration(videoDuration)}`;
            
            uploadBtn.disabled = false;
            uploadBtn.textContent = 'Upload Video';
        } catch (error) {
            showMessage('Error processing video file. Please try another file.', 'error');
            videoFileInput.value = '';
            videoPreview.style.display = 'none';
            selectedVideoFile = null;
            videoDuration = null;
            uploadBtn.disabled = false;
            uploadBtn.textContent = 'Upload Video';
        }
    });

    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const title = document.getElementById('title').value.trim();
        const description = document.getElementById('description').value.trim();
        const category = document.getElementById('category').value;

        // Validation
        if (!title || !category) {
            showMessage('Please fill in all required fields', 'error');
            return;
        }

        if (!selectedVideoFile) {
            showMessage('Please select a video file', 'error');
            return;
        }

        if (!videoDuration) {
            showMessage('Please wait for video to be processed', 'error');
            return;
        }

        uploadBtn.disabled = true;
        uploadBtn.textContent = 'Uploading...';

        try {
            const currentUser = JSON.parse(localStorage.getItem('zakube_current_user'));
            
            // Convert video to base64
            const videoBase64 = await fileToBase64(selectedVideoFile);
            
            // Check if base64 string is too large (localStorage limit ~5-10MB)
            // For larger files, we'd need IndexedDB or a backend server
            if (videoBase64.length > 5 * 1024 * 1024) {
                showMessage('Video file is too large for local storage. Please use a smaller file (< 5MB).', 'error');
                uploadBtn.disabled = false;
                uploadBtn.textContent = 'Upload Video';
                return;
            }
            
            // Create video object
            const video = {
                id: Date.now().toString(),
                title,
                description,
                category,
                duration: formatDuration(videoDuration),
                videoData: videoBase64, // Store base64 encoded video
                videoType: selectedVideoFile.type,
                channel: currentUser.username,
                channelId: currentUser.id,
                views: 0,
                likes: 0,
                dislikes: 0,
                likedBy: [], // Array of user IDs who liked
                dislikedBy: [], // Array of user IDs who disliked
                time: 'Just now',
                thumbnail: category.charAt(0).toUpperCase(),
                createdAt: new Date().toISOString()
            };

            // Save video
            const videos = JSON.parse(localStorage.getItem('zakube_videos') || '[]');
            videos.push(video);
            localStorage.setItem('zakube_videos', JSON.stringify(videos));

            showMessage('Video uploaded successfully! Redirecting...', 'success');

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } catch (error) {
            console.error('Upload error:', error);
            showMessage('Error uploading video. Please try again.', 'error');
            uploadBtn.disabled = false;
            uploadBtn.textContent = 'Upload Video';
        }
    });
});

function showMessage(text, type) {
    const message = document.getElementById('message');
    message.textContent = text;
    message.className = `message ${type} show`;
    setTimeout(() => {
        message.classList.remove('show');
    }, 5000);
}
