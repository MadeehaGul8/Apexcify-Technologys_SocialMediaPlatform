import { store } from './store.js';
import { api } from './api.js';
import { Navbar } from './components/Navbar.js';
import { Feed } from './components/Feed.js';
import { Profile } from './components/Profile.js';
import { EditProfileModal } from './components/EditProfileModal.js';
import { Lightbox } from './components/Lightbox.js';
import { Auth } from './components/Auth.js';

class App {
    constructor() {
        this.root = document.getElementById('app');
        this.currentView = api.isAuthenticated() ? 'feed' : 'auth';
        this.mainContentArea = null;
    }

    async init() {
        store.init(); // Just local storage themes
        
        // Set Theme and Mood
        if (store.getTheme() === 'dark') document.documentElement.classList.add('dark');
        else document.documentElement.classList.remove('dark');
        this.applyMoodTheme(store.getMood());

        // Setup Modals
        EditProfileModal();
        Lightbox();

        if (api.isAuthenticated()) {
            this.showLoading();
            try {
                await store.loadInitialData();
            } catch (err) {
                this.currentView = 'auth';
            }
        }

        this.renderLayout();

        window.addEventListener('routeChange', (e) => {
            this.currentView = e.detail.view;
            this.renderLayout(); 
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        window.addEventListener('themeChanged', () => {
            this.renderLayout();
        });

        window.addEventListener('moodChanged', () => {
            this.applyMoodTheme(store.getMood());
        });

        window.addEventListener('authExpired', () => {
            this.currentView = 'auth';
            this.renderLayout();
        });
    }

    applyMoodTheme(moodId) {
        document.body.className = document.body.className.replace(/\btheme-\S+/g, '');
        if (moodId && moodId !== 'all') document.body.classList.add(`theme-${moodId}`);
    }

    showLoading() {
        this.root.innerHTML = `
            <div class="min-h-screen flex items-center justify-center">
                <i class="fa-solid fa-circle-notch fa-spin text-4xl text-brand-primary"></i>
            </div>
        `;
    }

    renderLayout() {
        this.root.innerHTML = '';
        
        if (this.currentView === 'auth') {
            this.root.appendChild(Auth());
            return;
        }

        this.root.appendChild(Navbar(this.currentView));
        
        this.mainContentArea = document.createElement('main');
        this.mainContentArea.className = 'flex-1 bg-gray-50 dark:bg-dark-bg min-h-screen pb-20 md:pb-0 overflow-y-auto';
        this.root.appendChild(this.mainContentArea);

        if (this.currentView === 'feed') this.mainContentArea.appendChild(Feed());
        else if (this.currentView === 'profile') this.mainContentArea.appendChild(Profile());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();
});
