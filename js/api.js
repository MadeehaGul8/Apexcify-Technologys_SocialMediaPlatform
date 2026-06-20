const BASE_URL = 'http://127.0.0.1:8000/api';

export const api = {
    async request(endpoint, options = {}) {
        let token = localStorage.getItem('pulse_access_token');
        
        const headers = {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers
        };

        let response = await fetch(`${BASE_URL}${endpoint}`, config);

        if (response.status === 401 && token) {
            // Try to refresh token
            const refresh = localStorage.getItem('pulse_refresh_token');
            if (refresh) {
                const refreshRes = await fetch(`${BASE_URL}/auth/refresh/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refresh })
                });

                if (refreshRes.ok) {
                    const data = await refreshRes.json();
                    localStorage.setItem('pulse_access_token', data.access);
                    headers['Authorization'] = `Bearer ${data.access}`;
                    config.headers = headers;
                    response = await fetch(`${BASE_URL}${endpoint}`, config);
                } else {
                    this.logout();
                    window.dispatchEvent(new Event('authExpired'));
                }
            } else {
                this.logout();
                window.dispatchEvent(new Event('authExpired'));
            }
        }

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw { status: response.status, data: errData };
        }

        // 204 No Content won't have JSON body
        if (response.status === 204) return null;
        
        return await response.json();
    },

    login: async function(username, password) {
        const res = await this.request('/auth/login/', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        localStorage.setItem('pulse_access_token', res.access);
        localStorage.setItem('pulse_refresh_token', res.refresh);
        return res;
    },

    register: async function(userData) {
        return await this.request('/auth/register/', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    },

    logout: function() {
        localStorage.removeItem('pulse_access_token');
        localStorage.removeItem('pulse_refresh_token');
        window.dispatchEvent(new Event('authExpired'));
    },

    isAuthenticated: function() {
        return !!localStorage.getItem('pulse_access_token');
    },

    // Users
    getCurrentUser: () => api.request('/users/me/'),
    getUser: (id) => api.request(`/users/${id}/`),
    updateProfile: (data) => api.request('/users/me/', { method: 'PUT', body: JSON.stringify(data) }),
    toggleFollow: (id) => api.request(`/users/${id}/follow/`, { method: 'POST' }),

    // Posts
    getPosts: () => api.request('/posts/'),
    createPost: (data) => api.request('/posts/', { method: 'POST', body: JSON.stringify(data) }),
    toggleLike: (id) => api.request(`/posts/${id}/like/`, { method: 'POST' }),
    incrementShare: (id) => api.request(`/posts/${id}/share/`, { method: 'POST' }),

    // Comments
    addComment: (postId, content) => api.request(`/posts/${postId}/comments/`, { method: 'POST', body: JSON.stringify({ content }) })
};
