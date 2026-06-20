import { store } from '../store.js';
import { createElementFromHTML, showToast } from '../utils.js';
import { MOODS } from '../constants.js';

export const PostComposer = () => {
    const user = store.getCurrentUser();
    const html = `
        <div class="glass dark:glass rounded-2xl p-4 mb-6 shadow-sm animate-fade-in border border-gray-200 dark:border-dark-border">
            <div class="flex gap-4">
                <img src="${user.avatar || 'https://ui-avatars.com/api/?name=' + user.username}" alt="User" class="w-10 h-10 rounded-full object-cover shadow-sm">
                <div class="flex-1">
                    <textarea id="composer-text" rows="2" placeholder="How are you feeling, ${(user.name || user.username).split(' ')[0]}?" class="w-full bg-transparent resize-none outline-none text-lg placeholder-gray-400 dark:text-white mb-2"></textarea>
                    
                    <!-- Image Preview -->
                    <div id="composer-img-preview-wrap" class="hidden relative mb-3 rounded-xl overflow-hidden group">
                        <img id="composer-img-preview" src="" class="w-full h-auto object-cover max-h-64">
                        <button id="composer-rm-img" class="absolute top-2 right-2 bg-black/50 text-white w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                </div>
            </div>
            
            <div class="border-t border-gray-100 dark:border-dark-border pt-3 mt-1 flex flex-col md:flex-row justify-between items-center gap-3">
                
                <div class="flex items-center gap-2 w-full md:w-auto">
                    <!-- Image Upload Mock -->
                    <button id="composer-add-img" class="p-2 rounded-full hover:bg-primary-50 text-primary-500 dark:hover:bg-primary-900/20 transition-colors" title="Add Image">
                        <i class="fa-regular fa-image text-xl"></i>
                    </button>
                    <!-- Emoji Picker Mock -->
                    <button id="composer-emoji" class="p-2 rounded-full hover:bg-primary-50 text-yellow-500 dark:hover:bg-primary-900/20 transition-colors" title="Add Emoji">
                        <i class="fa-regular fa-face-smile text-xl"></i>
                    </button>
                    
                    <!-- Mini Mood Selector for Post -->
                    <div class="ml-2 pl-2 border-l border-gray-200 dark:border-dark-border flex gap-1 overflow-x-auto">
                        ${MOODS.filter(m => m.id !== 'all').map(m => `
                            <button class="composer-mood-pill w-8 h-8 rounded-full border border-gray-200 dark:border-dark-border flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-surface transition-colors" data-mood="${m.id}" title="${m.label}">${m.icon}</button>
                        `).join('')}
                    </div>
                </div>

                <button id="composer-submit" class="btn-primary w-full md:w-auto px-6 py-2 rounded-full font-semibold opacity-50 cursor-not-allowed transition-all" disabled>
                    Post
                </button>
            </div>
        </div>
    `;
    const element = createElementFromHTML(html);

    const textarea = element.querySelector('#composer-text');
    const addImgBtn = element.querySelector('#composer-add-img');
    const rmImgBtn = element.querySelector('#composer-rm-img');
    const imgPreviewWrap = element.querySelector('#composer-img-preview-wrap');
    const imgPreview = element.querySelector('#composer-img-preview');
    const emojiBtn = element.querySelector('#composer-emoji');
    const submitBtn = element.querySelector('#composer-submit');
    const moodPills = element.querySelectorAll('.composer-mood-pill');

    let currentImg = null;
    let currentMood = 'all';

    const validate = () => {
        if (textarea.value.trim().length > 0 || currentImg) {
            submitBtn.removeAttribute('disabled');
            submitBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        } else {
            submitBtn.setAttribute('disabled', 'true');
            submitBtn.classList.add('opacity-50', 'cursor-not-allowed');
        }
    };

    textarea.addEventListener('input', validate);

    addImgBtn.addEventListener('click', () => {
        currentImg = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
        imgPreview.src = currentImg;
        imgPreviewWrap.classList.remove('hidden');
        validate();
    });

    rmImgBtn.addEventListener('click', () => {
        currentImg = null;
        imgPreview.src = '';
        imgPreviewWrap.classList.add('hidden');
        validate();
    });

    emojiBtn.addEventListener('click', () => {
        textarea.value += '🚀';
        validate();
    });

    moodPills.forEach(pill => {
        pill.addEventListener('click', () => {
            moodPills.forEach(p => p.classList.remove('bg-primary-100', 'border-primary-500', 'dark:bg-primary-900/50'));
            if (currentMood === pill.dataset.mood) {
                currentMood = 'all'; // toggle off
            } else {
                currentMood = pill.dataset.mood;
                pill.classList.add('bg-primary-100', 'border-primary-500', 'dark:bg-primary-900/50');
            }
        });
    });

    submitBtn.addEventListener('click', async () => {
        if (textarea.value.trim() || currentImg) {
            submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i>';
            submitBtn.disabled = true;
            try {
                await store.addPost(textarea.value.trim(), currentImg, currentMood);
                textarea.value = '';
                currentImg = null;
                currentMood = 'all';
                imgPreviewWrap.classList.add('hidden');
                moodPills.forEach(p => p.classList.remove('bg-primary-100', 'border-primary-500', 'dark:bg-primary-900/50'));
                showToast('Post created successfully!');
            } catch (err) {
                showToast('Failed to create post', 'error');
            } finally {
                submitBtn.innerHTML = 'Post';
                validate();
            }
        }
    });

    return element;
};
