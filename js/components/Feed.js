import { store } from '../store.js';
import { createElementFromHTML } from '../utils.js';
import { PostComposer } from './PostComposer.js';
import { MoodSelector } from './MoodSelector.js';
import { Post } from './Post.js';

export const Feed = () => {
    const html = `
        <div class="w-full max-w-2xl mx-auto py-6 px-4 md:px-0 animate-fade-in" id="feed-container">
            <div id="composer-wrapper"></div>
            <div id="mood-selector-wrapper"></div>
            <div id="posts-wrapper" class="flex flex-col gap-2"></div>
        </div>
    `;
    const element = createElementFromHTML(html);
    
    element.querySelector('#composer-wrapper').appendChild(PostComposer());
    element.querySelector('#mood-selector-wrapper').appendChild(MoodSelector());
    
    const postsWrapper = element.querySelector('#posts-wrapper');

    const renderPosts = () => {
        postsWrapper.innerHTML = '';
        const currentPosts = store.getPosts();
        const currentMood = store.getMood();
        
        let filteredPosts = currentMood !== 'all' ? currentPosts.filter(p => p.mood === currentMood) : currentPosts;

        if (filteredPosts.length === 0) {
            postsWrapper.innerHTML = `
                <div class="text-center py-12 glass dark:glass rounded-2xl animate-fade-in">
                    <div class="w-16 h-16 bg-gray-100 dark:bg-dark-surface rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fa-solid fa-ghost text-2xl text-gray-400"></i>
                    </div>
                    <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-2">No posts found</h3>
                    <p class="text-gray-500 text-sm">Be the first to share your mood!</p>
                </div>
            `;
            return;
        }

        filteredPosts.forEach(postData => {
            const p = Post(postData);
            if (p) postsWrapper.appendChild(p);
        });
    };

    renderPosts();
    
    // Clean up old listeners to prevent duplication if re-rendered
    window.removeEventListener('storeUpdated', renderPosts);
    window.removeEventListener('moodChanged', renderPosts);
    window.addEventListener('storeUpdated', renderPosts);
    window.addEventListener('moodChanged', renderPosts);

    return element;
};
