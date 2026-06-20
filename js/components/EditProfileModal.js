import { store } from '../store.js';
import { createElementFromHTML, showToast } from '../utils.js';

export const EditProfileModal = () => {
    const html = `
        <div id="edit-profile-overlay" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center opacity-0 pointer-events-none transition-opacity duration-300">
            <div class="bg-white dark:bg-dark-surface w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden transform scale-95 transition-transform duration-300 border border-gray-100 dark:border-dark-border m-4 flex flex-col max-h-[90vh]">
                <div class="flex items-center justify-between p-4 border-b border-gray-100 dark:border-dark-border shrink-0">
                    <h2 class="text-xl font-bold">Edit Profile</h2>
                    <button id="close-edit-btn" class="text-gray-500 hover:text-gray-800 dark:hover:text-white transition-colors w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center"><i class="fa-solid fa-xmark text-lg"></i></button>
                </div>
                <div class="p-6 overflow-y-auto custom-scrollbar flex-1">
                    <div class="space-y-4">
                        <div><label class="block text-sm font-medium mb-1">Name</label><input type="text" id="edit-name" class="w-full bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-xl px-4 py-2 outline-none focus:border-primary-500 transition-colors"></div>
                        <div><label class="block text-sm font-medium mb-1">Handle</label><input type="text" id="edit-handle" class="w-full bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-xl px-4 py-2 outline-none focus:border-primary-500 transition-colors"></div>
                        <div><label class="block text-sm font-medium mb-1">Bio</label><textarea id="edit-bio" rows="4" class="w-full bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-xl px-4 py-2 outline-none focus:border-primary-500 transition-colors resize-none"></textarea></div>
                    </div>
                </div>
                <div class="p-4 border-t border-gray-100 dark:border-dark-border bg-gray-50/50 dark:bg-dark-bg/50 flex justify-end gap-3 shrink-0">
                    <button id="cancel-edit-btn" class="px-6 py-2 rounded-full font-semibold hover:bg-gray-200 dark:hover:bg-dark-surface transition-colors">Cancel</button>
                    <button id="save-profile-btn" class="btn-primary px-6 py-2 rounded-full font-semibold hover-scale">Save Changes</button>
                </div>
            </div>
        </div>
    `;
    const element = createElementFromHTML(html);
    const modalRoot = document.getElementById('modal-root');
    const existing = document.getElementById('edit-profile-overlay');
    if (existing) existing.remove();
    modalRoot.appendChild(element);

    const overlay = document.getElementById('edit-profile-overlay');
    const container = overlay.querySelector('.bg-white');
    
    const close = () => { overlay.classList.remove('opacity-100', 'pointer-events-auto'); container.classList.remove('scale-100'); };
    const open = () => {
        const user = store.getCurrentUser();
        document.getElementById('edit-name').value = user.name;
        document.getElementById('edit-handle').value = user.handle;
        document.getElementById('edit-bio').value = user.bio;
        overlay.classList.add('opacity-100', 'pointer-events-auto'); container.classList.add('scale-100');
    };

    element.querySelector('#close-edit-btn').addEventListener('click', close);
    element.querySelector('#cancel-edit-btn').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

    element.querySelector('#save-profile-btn').addEventListener('click', () => {
        const data = store.getData();
        data.currentUser.name = document.getElementById('edit-name').value.trim();
        data.currentUser.handle = document.getElementById('edit-handle').value.trim();
        data.currentUser.bio = document.getElementById('edit-bio').value.trim();
        store.saveData(data);
        close();
        showToast('Profile updated!');
        window.dispatchEvent(new CustomEvent('routeChange', { detail: { view: 'profile' } }));
    });

    window.openEditProfileModal = open;
};
