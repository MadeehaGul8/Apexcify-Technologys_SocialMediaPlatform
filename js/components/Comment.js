import { store } from '../store.js';
import { escapeHTML, timeAgo, createElementFromHTML } from '../utils.js';

export const Comment = (commentData) => {
    const user = commentData.user;
    if (!user) return null;
    const html = `
        <div class="flex gap-3 py-3 border-b border-gray-50 dark:border-dark-border/50 last:border-0 animate-fade-in">
            <img src="${user.avatar || 'https://ui-avatars.com/api/?name=' + user.username}" alt="${user.username}" class="w-8 h-8 rounded-full object-cover">
            <div class="flex-1 bg-gray-50 dark:bg-dark-bg/50 rounded-2xl p-3">
                <div class="flex justify-between items-baseline mb-1">
                    <span class="font-bold text-sm text-gray-900 dark:text-gray-100">${escapeHTML(user.name || user.username)}</span>
                    <span class="text-xs text-gray-500">${timeAgo(commentData.created_at || commentData.timestamp)}</span>
                </div>
                <p class="text-sm text-gray-700 dark:text-gray-300 break-words">${escapeHTML(commentData.content)}</p>
            </div>
        </div>
    `;
    return createElementFromHTML(html);
};
