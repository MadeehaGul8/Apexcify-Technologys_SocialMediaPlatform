import { store } from '../store.js';
import { escapeHTML, timeAgo, createElementFromHTML, showToast } from '../utils.js';
import { MOODS } from '../constants.js';
import { Comment } from './Comment.js';

export const Post = (postData) => {
    const user = postData.user;
    const currentUser = store.getCurrentUser();
    if (!user) return null;

    const moodObj = postData.mood && postData.mood !== 'all' ? MOODS.find(m => m.id === postData.mood) : null;

    const html = `
        <article class="glass dark:glass rounded-2xl p-4 md:p-6 mb-6 animate-scale-in" id="post-${postData.id}">
            <!-- Post Header -->
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-3 cursor-pointer" data-user-id="${user.id}">
                    <img src="${user.avatar || 'https://ui-avatars.com/api/?name=' + user.username}" alt="${user.username}" class="w-12 h-12 rounded-full object-cover shadow-sm">
                    <div>
                        <div class="flex items-center gap-2">
                            <h3 class="font-bold text-gray-900 dark:text-gray-100 hover:underline">${escapeHTML(user.name || user.username)}</h3>
                            ${moodObj ? `<span class="text-xs px-2 py-0.5 rounded-full bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400 border border-primary-100 dark:border-primary-800/50 flex items-center gap-1"><span>${moodObj.icon}</span> Feeling ${moodObj.label}</span>` : ''}
                        </div>
                        <p class="text-xs text-gray-500">${escapeHTML(user.handle)} • ${timeAgo(postData.created_at || postData.timestamp)}</p>
                    </div>
                </div>
                <button class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-dark-surface flex items-center justify-center">
                    <i class="fa-solid fa-ellipsis"></i>
                </button>
            </div>

            <!-- Post Content -->
            <div class="mb-4 text-gray-800 dark:text-gray-200 text-sm md:text-base leading-relaxed">
                <p>${escapeHTML(postData.content).replace(/\n/g, '<br>')}</p>
            </div>

            <!-- Post Image -->
            ${postData.image ? `
                <div class="rounded-xl overflow-hidden mb-4 border border-gray-100 dark:border-dark-border cursor-pointer lightbox-trigger" data-img-src="${postData.image}">
                    <img src="${postData.image}" alt="Post image" class="w-full h-auto object-cover max-h-96 hover:scale-105 transition-transform duration-500">
                </div>
            ` : ''}

            <!-- Post Actions (Counters) -->
            <div class="flex items-center gap-6 py-3 border-t border-b border-gray-100 dark:border-dark-border mb-4">
                <button class="action-btn like-btn flex items-center gap-2 text-gray-500 hover:text-red-500 transition-colors ${postData.is_liked ? 'liked' : ''}" data-post-id="${postData.id}">
                    <i class="${postData.is_liked ? 'fa-solid' : 'fa-regular'} fa-heart text-xl transition-all"></i>
                    <span class="font-medium text-sm like-count">♡ ${postData.likes_count}</span>
                </button>
                
                <button class="action-btn comment-btn flex items-center gap-2 text-gray-500 hover:text-primary-500 transition-colors">
                    <i class="fa-regular fa-comment text-xl"></i>
                    <span class="font-medium text-sm">💬 ${postData.comments.length}</span>
                </button>

                <button class="action-btn share-btn flex items-center gap-2 text-gray-500 hover:text-green-500 transition-colors ml-auto">
                    <i class="fa-solid fa-arrow-up-from-bracket text-lg"></i>
                    <span class="font-medium text-sm share-count">🔄 ${postData.shares || 0}</span>
                </button>
            </div>

            <!-- Comments Section -->
            <div class="comments-section">
                <div class="flex gap-3 mb-4">
                    <img src="${currentUser.avatar || 'https://ui-avatars.com/api/?name=' + currentUser.username}" alt="You" class="w-8 h-8 rounded-full object-cover">
                    <div class="flex-1 flex bg-gray-50 dark:bg-dark-surface rounded-full border border-gray-200 dark:border-dark-border focus-within:border-primary-500 dark:focus-within:border-primary-500 transition-colors px-4 py-1 items-center">
                        <input type="text" class="comment-input flex-1 bg-transparent border-none outline-none text-sm dark:text-white" placeholder="Write a comment...">
                        <button class="submit-comment-btn text-primary-500 font-semibold text-sm opacity-50 cursor-not-allowed transition-opacity disabled:pointer-events-none" disabled>Post</button>
                    </div>
                </div>
                <div class="comments-list flex flex-col gap-1 max-h-64 overflow-y-auto pr-2 custom-scrollbar"></div>
            </div>
        </article>
    `;

    const element = createElementFromHTML(html);

    // Render existing comments
    const commentsList = element.querySelector('.comments-list');
    postData.comments.forEach(c => commentsList.appendChild(Comment(c)));

    // Like Logic
    const likeBtn = element.querySelector('.like-btn');
    const likeIcon = likeBtn.querySelector('i');
    const likeCount = likeBtn.querySelector('.like-count');
    likeBtn.addEventListener('click', async () => {
        const updatedPost = await store.toggleLike(postData.id);
        if (updatedPost.is_liked) {
            likeBtn.classList.add('liked');
            likeIcon.classList.replace('fa-regular', 'fa-solid');
        } else {
            likeBtn.classList.remove('liked');
            likeIcon.classList.replace('fa-solid', 'fa-regular');
        }
        likeCount.textContent = `♡ ${updatedPost.likes_count}`;
    });

    // Comment Logic
    const commentInput = element.querySelector('.comment-input');
    const submitCommentBtn = element.querySelector('.submit-comment-btn');
    const commentCount = element.querySelector('.comment-btn span');
    
    commentInput.addEventListener('input', (e) => {
        if (e.target.value.trim().length > 0) {
            submitCommentBtn.removeAttribute('disabled');
            submitCommentBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        } else {
            submitCommentBtn.setAttribute('disabled', 'true');
            submitCommentBtn.classList.add('opacity-50', 'cursor-not-allowed');
        }
    });

    const handleCommentSubmit = async () => {
        const content = commentInput.value.trim();
        if (content) {
            commentInput.disabled = true;
            submitCommentBtn.setAttribute('disabled', 'true');
            const newComment = await store.addComment(postData.id, content);
            commentInput.disabled = false;
            if (newComment) {
                commentsList.appendChild(Comment(newComment));
                commentInput.value = '';
                submitCommentBtn.classList.add('opacity-50', 'cursor-not-allowed');
                commentCount.textContent = `💬 ${parseInt(commentCount.textContent.replace('💬 ', '')) + 1}`;
                commentsList.scrollTop = commentsList.scrollHeight;
            } else {
                submitCommentBtn.removeAttribute('disabled');
            }
        }
    };
    submitCommentBtn.addEventListener('click', handleCommentSubmit);
    commentInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleCommentSubmit(); });

    // Share Logic
    const shareBtn = element.querySelector('.share-btn');
    const shareCount = element.querySelector('.share-count');
    shareBtn.addEventListener('click', async () => {
        const updatedPost = await store.incrementShare(postData.id);
        shareCount.textContent = `🔄 ${updatedPost.shares}`;
        navigator.clipboard.writeText(window.location.origin + '/post/' + postData.id).then(() => {
            showToast('Link copied to clipboard!');
        }).catch(() => showToast('Shared!', 'success')); // fallback
    });

    // Navigation & Lightbox
    const userHeader = element.querySelector('[data-user-id]');
    if (userHeader && userHeader.dataset.userId == currentUser.id) {
        userHeader.addEventListener('click', () => window.dispatchEvent(new CustomEvent('routeChange', { detail: { view: 'profile' } })));
    }
    const lightboxTrigger = element.querySelector('.lightbox-trigger');
    if (lightboxTrigger) {
        lightboxTrigger.addEventListener('click', () => {
            if (window.openLightbox) window.openLightbox(lightboxTrigger.dataset.imgSrc);
        });
    }

    return element;
};
