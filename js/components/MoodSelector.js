import { store } from '../store.js';
import { createElementFromHTML } from '../utils.js';
import { MOODS } from '../constants.js';

export const MoodSelector = () => {
    const currentMood = store.getMood();
    const renderPills = () => MOODS.map(mood => `
        <button class="mood-pill px-4 py-2 rounded-full whitespace-nowrap font-medium text-sm transition-all duration-300 border ${
            currentMood === mood.id ? 'bg-primary-500 text-white border-primary-500 shadow-md' : 'bg-transparent text-gray-600 dark:text-gray-400 border-gray-200 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-surface'
        }" data-mood="${mood.id}">
            <span class="mr-1">${mood.icon}</span> ${mood.label}
        </button>
    `).join('');

    const html = `
        <div class="w-full mb-6 glass dark:glass rounded-2xl p-4 sticky top-[88px] z-20 animate-slide-up">
            <h3 class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider">Feed Filter (Mood)</h3>
            <div class="flex gap-3 overflow-x-auto custom-scrollbar pb-2" id="mood-pill-container">
                ${renderPills()}
            </div>
        </div>
    `;
    const element = createElementFromHTML(html);
    element.querySelectorAll('.mood-pill').forEach(pill => {
        pill.addEventListener('click', (e) => {
            const selectedMood = e.currentTarget.dataset.mood;
            if (store.getMood() !== selectedMood) {
                store.setMood(selectedMood);
                element.querySelectorAll('.mood-pill').forEach(p => {
                    p.className = p.dataset.mood === selectedMood 
                        ? 'mood-pill px-4 py-2 rounded-full whitespace-nowrap font-medium text-sm transition-all duration-300 border bg-primary-500 text-white border-primary-500 shadow-md shadow-primary-500/30'
                        : 'mood-pill px-4 py-2 rounded-full whitespace-nowrap font-medium text-sm transition-all duration-300 border bg-transparent text-gray-600 dark:text-gray-400 border-gray-200 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-surface';
                });
            }
        });
    });
    return element;
};
