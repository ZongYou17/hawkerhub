// Jeffy/Kyran: pop-up notifications for promotions.
// Polls /notifications/broadcast every 15s and shows a toast for anything
// the browser hasn't already seen (tracked in sessionStorage so a refresh
// doesn't replay every notification, but a new tab does poll fresh).
// Include this script on any customer-facing page after api.js (or on
// pages without api.js, it falls back to a plain fetch).
(function () {
    const POLL_INTERVAL_MS = 15000;
    const SEEN_KEY = 'seenNotificationIds';

    function getSeenIds() {
        return new Set(JSON.parse(sessionStorage.getItem(SEEN_KEY)) || []);
    }

    function markSeen(id) {
        const seen = getSeenIds();
        seen.add(id);
        sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
    }

    function ensureContainer() {
        let container = document.getElementById('promo-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'promo-toast-container';
            container.style.cssText = `
                position: fixed; top: 20px; right: 20px; z-index: 9999;
                display: flex; flex-direction: column; gap: 10px;
                max-width: 320px;
            `;
            document.body.appendChild(container);
        }
        return container;
    }

    function showToast(notification) {
        const container = ensureContainer();
        const toast = document.createElement('div');
        toast.style.cssText = `
            background: #fff8e6; border: 2px solid #ffcc4d; border-radius: 10px;
            padding: 14px 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            font-family: Arial, sans-serif; animation: promoToastIn 0.25s ease-out;
        `;
        toast.innerHTML = `
            <div style="font-weight: 700; font-size: 14px; color: #8a5b00; margin-bottom: 4px;">
                🔔 ${escapeHtml(notification.Title)}
            </div>
            <div style="font-size: 13px; color: #444;">${escapeHtml(notification.Message)}</div>
        `;
        toast.style.cursor = 'pointer';
        toast.title = 'Click to dismiss';
        toast.onclick = () => toast.remove();

        container.appendChild(toast);
        markSeen(notification.NotificationID);

        setTimeout(() => toast.remove(), 8000);
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    async function poll() {
        try {
            const res = await fetch('/notifications/broadcast');
            const json = await res.json();
            const notifications = json.data || [];
            const seen = getSeenIds();

            notifications
                .filter(n => !seen.has(n.NotificationID))
                .forEach(showToast);
        } catch (err) {
            console.error('Failed to poll notifications', err);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        poll();
        setInterval(poll, POLL_INTERVAL_MS);
    });

    if (!document.getElementById('promo-toast-keyframes')) {
        const style = document.createElement('style');
        style.id = 'promo-toast-keyframes';
        style.textContent = `
            @keyframes promoToastIn {
                from { opacity: 0; transform: translateX(20px); }
                to { opacity: 1; transform: translateX(0); }
            }
        `;
        document.head.appendChild(style);
    }
})();
