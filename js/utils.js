export const escapeHTML = (str) => {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag));
};

export const timeAgo = (dateString) => {
    const date = new Date(dateString);
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = seconds / 3153600; if (interval > 1) return Math.floor(interval) + ' y ago';
    interval = seconds / 2592000; if (interval > 1) return Math.floor(interval) + ' m ago';
    interval = seconds / 86400; if (interval > 1) return Math.floor(interval) + ' d ago';
    interval = seconds / 3600; if (interval > 1) return Math.floor(interval) + ' h ago';
    interval = seconds / 60; if (interval > 1) return Math.floor(interval) + ' min ago';
    return 'Just now';
};

export const createElementFromHTML = (htmlString) => {
    const div = document.createElement('div');
    div.innerHTML = htmlString.trim();
    return div.firstChild; 
};

export const showToast = (message, type = 'success') => {
    const toastRoot = document.getElementById('toast-root');
    if (!toastRoot) return;
    const bgClass = type === 'success' ? 'bg-green-500' : 'bg-primary-500';
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-info-circle';
    const html = `
        <div class="${bgClass} text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-slide-up transition-all duration-300">
            <i class="fas ${icon}"></i>
            <span class="font-medium text-sm">${escapeHTML(message)}</span>
        </div>
    `;
    const toastEl = createElementFromHTML(html);
    toastRoot.appendChild(toastEl);
    setTimeout(() => {
        toastEl.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toastEl.remove(), 300);
    }, 3000);
};
