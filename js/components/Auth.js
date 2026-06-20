import { createElementFromHTML } from '../utils.js';
import { api } from '../api.js';
import { store } from '../store.js';

export const Auth = () => {
    let isLoginMode = true;

    const html = `
        <div class="min-h-screen flex items-center justify-center p-4">
            <div class="w-full max-w-md glass dark:glass rounded-3xl p-8 animate-fade-in">
                <div class="text-center mb-8">
                    <div class="w-16 h-16 bg-gradient-to-tr from-brand-primary to-brand-secondary rounded-2xl flex items-center justify-center mx-auto mb-4 transform rotate-12 shadow-lg">
                        <i class="fa-solid fa-bolt text-3xl text-white -rotate-12"></i>
                    </div>
                    <h2 class="text-2xl font-bold text-gray-900 dark:text-white" id="auth-title">Welcome back</h2>
                    <p class="text-gray-500 mt-2" id="auth-subtitle">Enter your details to access your account</p>
                </div>

                <form id="auth-form" class="space-y-4">
                    <div id="register-fields" class="hidden space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
                            <input type="text" id="username" class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-border focus:ring-2 focus:ring-brand-primary outline-none transition-shadow text-gray-900 dark:text-white" placeholder="johndoe">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Handle</label>
                            <input type="text" id="handle" class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-border focus:ring-2 focus:ring-brand-primary outline-none transition-shadow text-gray-900 dark:text-white" placeholder="@johndoe">
                        </div>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username (Login)</label>
                        <input type="text" id="login-username" required class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-border focus:ring-2 focus:ring-brand-primary outline-none transition-shadow text-gray-900 dark:text-white" placeholder="johndoe">
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                        <input type="password" id="password" required class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-border focus:ring-2 focus:ring-brand-primary outline-none transition-shadow text-gray-900 dark:text-white" placeholder="••••••••">
                    </div>

                    <div id="error-msg" class="text-red-500 text-sm hidden"></div>

                    <button type="submit" class="w-full py-3 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-medium transition-colors shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-2" id="submit-btn">
                        <span>Sign In</span>
                    </button>
                </form>

                <div class="mt-6 text-center">
                    <button id="toggle-mode" class="text-brand-primary hover:text-brand-secondary text-sm font-medium transition-colors">
                        Don't have an account? Sign up
                    </button>
                </div>
            </div>
        </div>
    `;

    const element = createElementFromHTML(html);

    const form = element.querySelector('#auth-form');
    const title = element.querySelector('#auth-title');
    const subtitle = element.querySelector('#auth-subtitle');
    const registerFields = element.querySelector('#register-fields');
    const loginUsernameInput = element.querySelector('#login-username');
    const usernameInput = element.querySelector('#username');
    const handleInput = element.querySelector('#handle');
    const passwordInput = element.querySelector('#password');
    const submitBtn = element.querySelector('#submit-btn span');
    const btnIcon = element.querySelector('#submit-btn');
    const toggleMode = element.querySelector('#toggle-mode');
    const errorMsg = element.querySelector('#error-msg');

    const toggleAuthMode = (e) => {
        e.preventDefault();
        isLoginMode = !isLoginMode;
        
        if (isLoginMode) {
            title.textContent = 'Welcome back';
            subtitle.textContent = 'Enter your details to access your account';
            registerFields.classList.add('hidden');
            loginUsernameInput.parentElement.classList.remove('hidden');
            usernameInput.removeAttribute('required');
            handleInput.removeAttribute('required');
            loginUsernameInput.setAttribute('required', 'true');
            submitBtn.textContent = 'Sign In';
            toggleMode.textContent = "Don't have an account? Sign up";
        } else {
            title.textContent = 'Create an account';
            subtitle.textContent = 'Join Pulse to connect with others';
            registerFields.classList.remove('hidden');
            loginUsernameInput.parentElement.classList.add('hidden');
            loginUsernameInput.removeAttribute('required');
            usernameInput.setAttribute('required', 'true');
            handleInput.setAttribute('required', 'true');
            submitBtn.textContent = 'Sign Up';
            toggleMode.textContent = 'Already have an account? Sign in';
        }
        errorMsg.classList.add('hidden');
    };

    toggleMode.addEventListener('click', toggleAuthMode);

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorMsg.classList.add('hidden');
        const prevContent = btnIcon.innerHTML;
        btnIcon.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i>';
        btnIcon.disabled = true;

        try {
            if (isLoginMode) {
                await api.login(loginUsernameInput.value, passwordInput.value);
                await store.loadInitialData();
                window.dispatchEvent(new CustomEvent('routeChange', { detail: { view: 'feed' } }));
            } else {
                await api.register({
                    username: usernameInput.value,
                    password: passwordInput.value,
                    handle: handleInput.value
                });
                // Auto login after register
                await api.login(usernameInput.value, passwordInput.value);
                await store.loadInitialData();
                window.dispatchEvent(new CustomEvent('routeChange', { detail: { view: 'feed' } }));
            }
        } catch (err) {
            errorMsg.textContent = err.data?.detail || err.data?.username?.[0] || 'Authentication failed. Please check your credentials.';
            errorMsg.classList.remove('hidden');
        } finally {
            btnIcon.innerHTML = prevContent;
            btnIcon.disabled = false;
        }
    });

    return element;
};
