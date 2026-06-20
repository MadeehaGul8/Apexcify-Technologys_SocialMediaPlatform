import { store } from '../store.js';
import { createElementFromHTML, escapeHTML, showToast } from '../utils.js';
import { Post } from './Post.js';

export const Profile = () => {
    const user = store.getCurrentUser();
    const allPosts = store.getPosts();
    const userPosts = allPosts.filter(p => p.user.id === user.id);
    
    const html = `
        <div class="w-full max-w-4xl mx-auto py-6 px-4 md:px-0 animate-fade-in" id="profile-container">
            <div class="relative w-full h-48 md:h-64 rounded-t-3xl overflow-hidden bg-gradient-to-r from-primary-600 to-primary-400">
                <div class="absolute inset-0 opacity-20" style="background-image: radial-gradient(circle at 2px 2px, white 1px, transparent 0); background-size: 20px 20px;"></div>
            </div>

            <div class="glass dark:glass rounded-b-3xl p-6 md:p-8 -mt-6 relative z-10 mx-2 md:mx-0 shadow-xl">
                <div class="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-16 md:-mt-20 mb-6">
                    <div class="relative">
                        <img src="${user.avatar || 'https://ui-avatars.com/api/?name=' + user.username}" alt="${user.username}" class="w-32 h-32 rounded-full border-4 border-white dark:border-dark-surface object-cover shadow-lg bg-white">
                        <button class="absolute bottom-2 right-2 bg-primary-500 text-white w-8 h-8 rounded-full flex items-center justify-center shadow hover:bg-primary-600 transition-colors">
                            <i class="fa-solid fa-camera text-sm"></i>
                        </button>
                    </div>
                    
                    <div class="flex-1">
                        <h1 class="text-3xl font-bold text-gray-900 dark:text-white">${escapeHTML(user.name || user.username)}</h1>
                        <p class="text-gray-500 font-medium">${escapeHTML(user.handle)}</p>
                    </div>

                    <div class="flex gap-3 w-full md:w-auto mt-4 md:mt-0">
                        <button id="edit-profile-btn" class="flex-1 md:flex-none px-6 py-2 rounded-full border border-gray-300 dark:border-dark-border font-semibold hover:bg-gray-50 dark:hover:bg-dark-surface transition-colors">
                            Edit Profile
                        </button>
                        <button id="profile-follow-btn" class="flex-1 md:flex-none px-6 py-2 rounded-full ${user.isFollowing ? 'border border-gray-300 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-surface text-gray-700 dark:text-gray-300' : 'btn-primary'} font-semibold transition-colors flex items-center justify-center gap-2">
                            ${user.isFollowing ? '<i class="fa-solid fa-check"></i> Following' : '<i class="fa-solid fa-plus"></i> Follow'}
                        </button>
                    </div>
                </div>

                <div class="mb-6">
                    <p class="text-gray-700 dark:text-gray-300 whitespace-pre-line">${escapeHTML(user.bio)}</p>
                </div>

                <div class="flex gap-6 border-t border-gray-100 dark:border-dark-border pt-6">
                    <div class="text-center">
                        <span class="block font-bold text-xl">${user.posts || userPosts.length}</span>
                        <span class="text-gray-500 text-sm">Posts</span>
                    </div>
                    <div class="text-center flex flex-col">
                        <span class="block font-bold text-xl" id="follower-count">${user.follower_count || 0}</span>
                        <span class="text-gray-500 text-sm">Followers</span>
                    </div>
                    <div class="text-center flex flex-col">
                        <span class="block font-bold text-xl" id="following-count">${user.following_count || 0}</span>
                        <span class="text-gray-500 text-sm">Following</span>
                    </div>
                </div>
            </div>

            <div class="mt-8">
                <h2 class="text-xl font-bold mb-6 px-2">Recent Posts</h2>
                <div id="profile-posts-wrapper" class="flex flex-col gap-2 max-w-2xl mx-auto"></div>
            </div>
        </div>
    `;
    const element = createElementFromHTML(html);
    const postsWrapper = element.querySelector('#profile-posts-wrapper');

    if (userPosts.length === 0) {
        postsWrapper.innerHTML = `<div class="text-center py-12 glass dark:glass rounded-2xl"><p class="text-gray-500">No posts yet.</p></div>`;
    } else {
        userPosts.forEach(postData => postsWrapper.appendChild(Post(postData)));
    }

    const editBtn = element.querySelector('#edit-profile-btn');
    if (editBtn) editBtn.addEventListener('click', () => { if (window.openEditProfileModal) window.openEditProfileModal(); });

    const followBtn = element.querySelector('#profile-follow-btn');
    if (followBtn) {
        followBtn.addEventListener('click', async () => {
            const isFollowing = await store.toggleFollow(user.id);
            window.dispatchEvent(new CustomEvent('routeChange', { detail: { view: 'profile' } }));
            showToast(isFollowing ? 'You are now following' : 'Unfollowed');
        });
    }

    return element;
};
