import { createElementFromHTML } from '../utils.js';

export const Lightbox = () => {
    const html = `
        <div id="lightbox-overlay" class="fixed inset-0 bg-black/90 backdrop-blur-md z-[60] flex items-center justify-center opacity-0 pointer-events-none transition-opacity duration-300">
            <button id="close-lightbox-btn" class="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors w-12 h-12 rounded-full hover:bg-white/10 flex items-center justify-center z-[61]"><i class="fa-solid fa-xmark text-2xl"></i></button>
            <div class="relative w-full h-full p-4 md:p-12 flex items-center justify-center transform scale-95 transition-transform duration-300" id="lightbox-container">
                <img id="lightbox-image" src="" class="max-w-full max-h-full object-contain rounded-lg shadow-2xl">
            </div>
        </div>
    `;
    const element = createElementFromHTML(html);
    const modalRoot = document.getElementById('modal-root');
    if (document.getElementById('lightbox-overlay')) document.getElementById('lightbox-overlay').remove();
    modalRoot.appendChild(element);

    const overlay = document.getElementById('lightbox-overlay');
    const container = document.getElementById('lightbox-container');
    const img = document.getElementById('lightbox-image');

    const close = () => { overlay.classList.remove('opacity-100', 'pointer-events-auto'); container.classList.remove('scale-100'); setTimeout(() => img.src = '', 300); };
    const open = (src) => { img.src = src; overlay.classList.add('opacity-100', 'pointer-events-auto'); container.classList.add('scale-100'); };

    element.querySelector('#close-lightbox-btn').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay || e.target === container) close(); });

    window.openLightbox = open;
};
