const API_BASE_URL = 'http://localhost:8080/api';

// State management
let currentUser = null;
let allPosts = [];
let currentRoute = 'home';

// DOM Elements - Initialize after page load
let loginBtn, registerBtn, logoutBtn, createPostBtn, userDisplay;
let postContent, charCount, submitPostBtn;
let postsContainer;
let loginForm, registerForm;

// Routing function
window.navigate = function(route) {
    console.log('Navigating to:', route);
    
    // Hide all routes
    document.querySelectorAll('.route').forEach(r => r.classList.remove('active'));
    
    // Show selected route
    const routeElement = document.getElementById(`${route}-route`);
    if (routeElement) {
        routeElement.classList.add('active');
        currentRoute = route;
        
        // Special handling for posts route
        if (route === 'posts') {
            loadPosts();
        }
    } else {
        console.error('Route not found:', route);
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeElements();
    attachEventListeners();
    checkStoredUser();
    
    // Set initial route
    navigate('home');
});

function initializeElements() {
    loginBtn = document.getElementById('loginBtn');
    registerBtn = document.getElementById('registerBtn');
    logoutBtn = document.getElementById('logoutBtn');
    createPostBtn = document.getElementById('createPostBtn');
    userDisplay = document.getElementById('userDisplay');
    postsContainer = document.getElementById('postsContainer');
    loginForm = document.getElementById('loginForm');
    registerForm = document.getElementById('registerForm');
    postContent = document.getElementById('postContent');
    charCount = document.getElementById('charCount');
    submitPostBtn = document.getElementById('submitPostBtn');
}

function attachEventListeners() {
    // Navigation buttons
    loginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('login');
    });
    
    registerBtn.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('register');
    });
    
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
        navigate('home');
    });
    
    // Character counter
    if (postContent) {
        postContent.addEventListener('input', () => {
            const length = postContent.value.length;
            charCount.textContent = `${length}/1000`;
        });
    }
    
    // Login form
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await handleLogin();
        });
    }
    
    // Register form
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await handleRegister();
        });
    }
    
    // Submit post button
    if (submitPostBtn) {
        submitPostBtn.addEventListener('click', async () => {
            await handleCreatePost();
        });
    }
}

function checkStoredUser() {
    const storedUser = sessionStorage.getItem('currentUser');
    if (storedUser) {
        try {
            currentUser = JSON.parse(storedUser);
            updateUI();
        } catch (e) {
            console.error('Error parsing stored user:', e);
        }
    }
}

// Login handler
async function handleLogin() {
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        console.log('Attempting login for:', username);
        const response = await fetch(`${API_BASE_URL}/users/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        console.log('Login response:', response.status, data);
        
        if (response.ok && data.id) {
            currentUser = data;
            sessionStorage.setItem('currentUser', JSON.stringify(data));
            updateUI();
            navigate('posts');
            await loadPosts();
        } else {
            alert(data.error || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed. Please check if the backend server is running.');
    }
}

// Register handler
async function handleRegister() {
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    try {
        console.log('Attempting registration for:', username);
        const response = await fetch(`${API_BASE_URL}/users/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        console.log('Register response:', response.status, data);
        
        if (response.ok && data.id) {
            currentUser = data;
            sessionStorage.setItem('currentUser', JSON.stringify(data));
            updateUI();
            navigate('posts');
            await loadPosts();
        } else {
            alert(data.error || 'Registration failed');
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('Registration failed. Please check if the backend server is running.');
    }
}

// Post creation handler
async function handleCreatePost() {
    if (!postContent) return;
    
    const content = postContent.value.trim();
    
    if (!content) {
        alert('Please enter some content');
        return;
    }
    
    if (!currentUser) {
        alert('Please login first');
        navigate('login');
        return;
    }
    
    try {
        console.log('Creating post for user:', currentUser.username);
        const response = await fetch(`${API_BASE_URL}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                content: content,
                userId: currentUser.id
            })
        });
        
        console.log('Create post response:', response.status);
        
        if (response.ok) {
            postContent.value = '';
            charCount.textContent = '0/1000';
            await loadPosts();
        } else {
            const errorData = await response.json();
            alert(errorData.error || 'Failed to create post');
        }
    } catch (error) {
        console.error('Post creation error:', error);
        alert('Failed to create post. Please check if the backend server is running.');
    }
}

// Load all posts
async function loadPosts() {
    if (!postsContainer) return;
    
    try {
        console.log('Loading posts from:', `${API_BASE_URL}/posts`);
        const response = await fetch(`${API_BASE_URL}/posts`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const posts = await response.json();
        console.log('Posts loaded:', posts.length);
        
        allPosts = posts;
        displayPosts(posts);
    } catch (error) {
        console.error('Error loading posts:', error);
        if (postsContainer) {
            postsContainer.innerHTML = `
                <div class="empty-state">
                    <h3>Failed to load posts</h3>
                    <p>Please make sure the backend server is running on http://localhost:8080</p>
                    <p style="font-size: 0.9rem; color: #999;">Error: ${error.message}</p>
                </div>
            `;
        }
    }
}

// Display posts
function displayPosts(posts) {
    if (!postsContainer) return;
    
    if (posts.length === 0) {
        postsContainer.innerHTML = '<div class="empty-state">No posts yet. Be the first to post!</div>';
        return;
    }
    
    postsContainer.innerHTML = posts.map(post => `
        <div class="post">
            <div class="post-header">
                <span class="post-author">@${post.user.username}</span>
                <span class="post-date">${formatDate(post.createdAt)}</span>
            </div>
            <div class="post-content">${escapeHtml(post.content)}</div>
            <div class="post-actions">
                <button class="btn btn-view" onclick="viewPost(${post.id})">View & Comment</button>
                ${currentUser && currentUser.id === post.user.id ? `<button class="btn btn-delete" onclick="deletePost(${post.id})">Delete</button>` : ''}
            </div>
            ${post.comments && post.comments.length > 0 ? `
                <div class="comments">
                    <h3>Comments (${post.comments.length})</h3>
                    ${post.comments.slice(0, 2).map(comment => `
                        <div class="comment">
                            <div class="comment-author">@${comment.user.username}</div>
                            <div class="comment-content">${escapeHtml(comment.content)}</div>
                            <div class="comment-date">${formatDate(comment.createdAt)}</div>
                        </div>
                    `).join('')}
                    ${post.comments.length > 2 ? `<p style="color: #999; margin-top: 0.5rem;">...and ${post.comments.length - 2} more</p>` : ''}
                </div>
            ` : ''}
        </div>
    `).join('');
}

// View post with comments
window.viewPost = async function(postId) {
    const post = allPosts.find(p => p.id === postId);
    if (!post) return;
    
    // Create a modal for viewing the post and comments
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>Post Details</h2>
            <div class="post">
                <div class="post-header">
                    <span class="post-author">@${post.user.username}</span>
                    <span class="post-date">${formatDate(post.createdAt)}</span>
                </div>
                <div class="post-content">${escapeHtml(post.content)}</div>
            </div>
            <div class="comments" id="modalComments">
                <h3>Comments</h3>
            </div>
            ${currentUser ? `
                <div class="comment-form">
                    <textarea id="newComment" placeholder="Write a comment..." rows="3"></textarea>
                    <button onclick="addComment(${postId})">Add Comment</button>
                </div>
            ` : ''}
        </div>
    `;
    document.body.appendChild(modal);
    
    // Load comments
    await loadComments(postId, modal.querySelector('#modalComments'));
    
    // Close modal on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Load comments for a post
async function loadComments(postId, container) {
    try {
        const response = await fetch(`${API_BASE_URL}/comments/post/${postId}`);
        const comments = await response.json();
        
        if (comments.length === 0) {
            container.innerHTML = '<p class="empty-state">No comments yet</p>';
            return;
        }
        
        container.innerHTML = `
            <h3>Comments (${comments.length})</h3>
            ${comments.map(comment => `
                <div class="comment">
                    <div class="comment-author">@${comment.user.username}</div>
                    <div class="comment-content">${escapeHtml(comment.content)}</div>
                    <div class="comment-date">${formatDate(comment.createdAt)}</div>
                </div>
            `).join('')}
        `;
    } catch (error) {
        console.error('Error loading comments:', error);
    }
}

// Add comment
window.addComment = async function(postId) {
    if (!currentUser) {
        alert('Please login first');
        navigate('login');
        return;
    }
    
    const commentText = document.getElementById('newComment').value.trim();
    if (!commentText) {
        alert('Please enter a comment');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                postId: postId,
                userId: currentUser.id,
                content: commentText
            })
        });
        
        if (response.ok) {
            // Reload comments
            const modal = document.querySelector('.modal');
            const commentsContainer = modal.querySelector('.comments');
            await loadComments(postId, commentsContainer);
            document.getElementById('newComment').value = '';
            await loadPosts(); // Refresh main feed
        } else {
            alert('Failed to add comment');
        }
    } catch (error) {
        console.error('Error adding comment:', error);
        alert('Failed to add comment. Please try again.');
    }
}

// Delete post
window.deletePost = async function(postId) {
    if (!confirm('Are you sure you want to delete this post?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/posts/${postId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            await loadPosts();
        } else {
            alert('Failed to delete post');
        }
    } catch (error) {
        console.error('Error deleting post:', error);
        alert('Failed to delete post. Please try again.');
    }
}

// Update UI based on login state
function updateUI() {
    if (currentUser) {
        if (loginBtn) loginBtn.style.display = 'none';
        if (registerBtn) registerBtn.style.display = 'none';
        if (createPostBtn) createPostBtn.style.display = 'block';
        if (logoutBtn) logoutBtn.style.display = 'block';
        if (userDisplay) {
            userDisplay.textContent = `@${currentUser.username}`;
            userDisplay.style.display = 'block';
        }
        const createPostSection = document.getElementById('createPostSection');
        if (createPostSection) createPostSection.style.display = 'block';
    } else {
        if (loginBtn) loginBtn.style.display = 'block';
        if (registerBtn) registerBtn.style.display = 'block';
        if (createPostBtn) createPostBtn.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (userDisplay) userDisplay.style.display = 'none';
        const createPostSection = document.getElementById('createPostSection');
        if (createPostSection) createPostSection.style.display = 'none';
    }
}

// Logout
function logout() {
    currentUser = null;
    sessionStorage.removeItem('currentUser');
    updateUI();
}

// Utility functions
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
