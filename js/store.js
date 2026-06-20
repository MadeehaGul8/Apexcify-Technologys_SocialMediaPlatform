import { api } from './api.js';

let appState = {
    currentUser: null,
    posts: []
};

export const store = {
    init() {
        if (!localStorage.getItem('pulse_theme')) localStorage.setItem('pulse_theme', 'dark');
        if (!localStorage.getItem('pulse_mood')) localStorage.setItem('pulse_mood', 'all');
    },

    async loadInitialData() {
        const [user, posts] = await Promise.all([
            api.getCurrentUser(),
            api.getPosts()
        ]);
        appState.currentUser = user;
        appState.posts = posts;
        window.dispatchEvent(new Event('storeUpdated'));
    },

    getData() {
        return appState;
    },

    getCurrentUser() { 
        return appState.currentUser; 
    },

    async getUser(id) {
        if (id === appState.currentUser.id || id === 'me') return appState.currentUser;
        return await api.getUser(id);
    },

    getPosts() { 
        return appState.posts; 
    },

    async addPost(content, imageUrl = null, mood = 'all') {
        const newPost = await api.createPost({
            content,
            image: imageUrl,
            mood
        });
        appState.posts.unshift(newPost);
        window.dispatchEvent(new Event('storeUpdated'));
        return newPost;
    },

    async toggleLike(postId) {
        // Optimistic update
        const post = appState.posts.find(p => p.id === postId);
        if (post) {
            post.is_liked = !post.is_liked;
            post.likes_count += post.is_liked ? 1 : -1;
            window.dispatchEvent(new Event('storeUpdated'));
        }

        try {
            const res = await api.toggleLike(postId);
            if (post) {
                post.is_liked = res.liked;
                post.likes_count = res.likes_count;
            }
        } catch (err) {
            // Revert
            if (post) {
                post.is_liked = !post.is_liked;
                post.likes_count += post.is_liked ? 1 : -1;
                window.dispatchEvent(new Event('storeUpdated'));
            }
        }
        return post;
    },

    async incrementShare(postId) {
        const post = appState.posts.find(p => p.id === postId);
        if (post) {
            post.shares += 1;
            window.dispatchEvent(new Event('storeUpdated'));
        }
        try {
            const res = await api.incrementShare(postId);
            if (post) post.shares = res.shares;
        } catch(err) {
            if (post) post.shares -= 1;
        }
        window.dispatchEvent(new Event('storeUpdated'));
        return post;
    },

    async addComment(postId, content) {
        const newComment = await api.addComment(postId, content);
        const post = appState.posts.find(p => p.id === postId);
        if (post) {
            post.comments.push(newComment);
            window.dispatchEvent(new Event('storeUpdated'));
        }
        return newComment;
    },

    async toggleFollow(userId) {
        if (!userId) userId = appState.currentUser.id; // Not fully relevant as you don't follow yourself, but fallback
        const res = await api.toggleFollow(userId);
        return res.following;
    },

    getTheme() { return localStorage.getItem('pulse_theme') || 'dark'; },
    
    toggleTheme() {
        const current = this.getTheme();
        const next = current === 'dark' ? 'light' : 'dark';
        localStorage.setItem('pulse_theme', next);
        return next;
    },
    
    getMood() { return localStorage.getItem('pulse_mood') || 'all'; },
    
    setMood(mood) {
        localStorage.setItem('pulse_mood', mood);
        window.dispatchEvent(new Event('moodChanged'));
    }
};
