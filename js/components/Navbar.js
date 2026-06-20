import { store } from '../store.js';
import { createElementFromHTML } from '../utils.js';

export const Navbar = (currentView) => {
    const user = store.getCurrentUser();
    const isDark = document.documentElement.classList.contains('dark');
    
    const html = `
        <aside class="w-full md:w-64 glass-nav md:h-screen md:sticky md:top-0 z-40 flex flex-col justify-between py-4 px-6 md:py-8 transition-colors duration-300">
            <div>
                <!-- Logo -->
                <div class="flex items-center justify-between md:justify-start gap-3 mb-8 cursor-pointer hover-scale" data-view="feed">
                    <div class="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
                        <i class="fa-solid fa-bolt text-xl font-bold"></i>
                    </div>
                    <span class="text-2xl font-bold tracking-tight hidden md:block">Pulse</span>
                    
                    <!-- Mobile Menu Button -->
                    <button id="mobile-menu-btn" class="md:hidden text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors">
                        <i class="fa-solid fa-bars text-xl"></i>
                    </button>
                </div>

                <!-- Nav Links -->
                <nav id="nav-menu" class="hidden md:flex flex-col gap-2">
                    <button class="nav-item ${currentView === 'feed' ? 'active bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-surface'} flex items-center gap-4 px-4 py-3 rounded-xl w-full text-left transition-all duration-200" data-view="feed">
                        <i class="fa-solid fa-house w-6 text-center text-lg"></i>
                        <span class="font-medium">Home Feed</span>
                    </button>
                    <button class="nav-item ${currentView === 'profile' ? 'active bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-surface'} flex items-center gap-4 px-4 py-3 rounded-xl w-full text-left transition-all duration-200" data-view="profile">
                        <i class="fa-regular fa-user w-6 text-center text-lg"></i>
                        <span class="font-medium">Profile</span>
                    </button>
                    <button class="nav-item text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-surface flex items-center gap-4 px-4 py-3 rounded-xl w-full text-left transition-all duration-200">
                        <i class="fa-regular fa-bell w-6 text-center text-lg"></i>
                        <span class="font-medium">Notifications</span>
                        <span class="ml-auto bg-primary-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">3</span>
                    </button>
                </nav>
            </div>

            <div class="hidden md:flex flex-col gap-4 mt-8">
                <!-- Theme Toggle (Sun/Moon) -->
                <button id="theme-toggle" class="flex items-center gap-4 px-4 py-3 rounded-xl w-full text-left transition-all duration-200 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-surface">
                    <div class="relative w-12 h-6 rounded-full bg-gray-200 dark:bg-gray-700 transition-colors flex items-center">
                        <div class="absolute left-1 w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${isDark ? 'translate-x-6' : 'translate-x-0'} flex items-center justify-center">
                            <i class="${isDark ? 'fa-solid fa-moon text-[8px] text-gray-800' : 'fa-solid fa-sun text-[8px] text-yellow-500'}"></i>
                        </div>
                    </div>
                    <span class="font-medium">${isDark ? 'Dark Mode' : 'Light Mode'}</span>
                </button>

                <!-- User Mini Profile -->
                <div class="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-surface cursor-pointer transition-colors mt-auto border border-transparent dark:hover:border-dark-border" data-view="profile">
                    <img src="${user.avatar || 'https://ui-avatars.com/api/?name=' + user.name}" alt="User Avatar" class="w-10 h-10 rounded-full object-cover">
                    <div class="flex flex-col overflow-hidden">
                        <span class="font-medium text-sm truncate">${user.name}</span>
                        <span class="text-xs text-gray-500 truncate">${user.handle}</span>
                    </div>
                </div>

                <!-- Logout Button -->
                <button id="logout-btn" class="flex items-center gap-4 px-4 py-3 rounded-xl w-full text-left transition-all duration-200 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                    <i class="fa-solid fa-arrow-right-from-bracket w-6 text-center text-lg"></i>
                    <span class="font-medium">Logout</span>
                </button>
            </div>
        </aside>
    `;
    const element = createElementFromHTML(html);

    const themeToggle = element.querySelector('#theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const isDarkNow = document.documentElement.classList.contains('dark');
            if (isDarkNow) {
                document.documentElement.classList.remove('dark');
                localStorage.setItem('pulse_theme', 'light');
            } else {
                document.documentElement.classList.add('dark');
                localStorage.setItem('pulse_theme', 'dark');
            }
            window.dispatchEvent(new Event('themeChanged'));
        });
    }

    const mobileBtn = element.querySelector('#mobile-menu-btn');
    const navMenu = element.querySelector('#nav-menu');
    if (mobileBtn && navMenu) {
        mobileBtn.addEventListener('click', () => {
            navMenu.classList.toggle('hidden');
            navMenu.classList.toggle('flex');
            navMenu.classList.add('animate-slide-up');
        });
    }

    const navItems = element.querySelectorAll('[data-view]');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const view = e.currentTarget.getAttribute('data-view');
            window.dispatchEvent(new CustomEvent('routeChange', { detail: { view } }));
        });
    });

    const logoutBtn = element.querySelector('#logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            import('../api.js').then(({ api }) => {
                api.logout();
            });
        });
    }

    return element;
};
