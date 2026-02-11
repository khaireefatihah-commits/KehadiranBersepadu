/**
 * Sistem Kehadiran - MRSM Sultan Azlan Shah
 * Login Page JavaScript
 */

document.addEventListener('DOMContentLoaded', function () {
    const loginForm = document.getElementById('login-form');

    // Login form submission
    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const userId = document.getElementById('user-id').value.trim();
        const password = document.getElementById('password').value;

        if (!userId || !password) {
            showNotification('Sila isi semua maklumat', 'error');
            return;
        }

        // Show loading state
        const btnLogin = document.getElementById('btn-login');
        const originalText = btnLogin.textContent;
        btnLogin.textContent = 'Sedang log masuk...';
        btnLogin.disabled = true;

        // Simulate login (replace with actual API call)
        setTimeout(function () {
            console.log('Login attempt:', { userId, password: '***' });

            // For demo - show success
            showNotification('Log masuk berjaya! Mengalihkan...', 'success');

            // Reset button
            btnLogin.textContent = originalText;
            btnLogin.disabled = false;

            // Redirect to dashboard
            setTimeout(function () {
                window.location.href = 'dashboard.html';
            }, 1000);
        }, 1500);
    });

    /**
     * Show notification toast
     * @param {string} message - Notification message
     * @param {string} type - 'success' or 'error'
     */
    function showNotification(message, type) {
        // Remove existing notification if any
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span class="notification-icon">${type === 'success' ? '✓' : '✕'}</span>
            <span class="notification-message">${message}</span>
        `;

        // Add styles dynamically
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 16px 24px;
            background: ${type === 'success' ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #ef4444, #dc2626)'};
            color: white;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            display: flex;
            align-items: center;
            gap: 12px;
            font-family: 'Poppins', sans-serif;
            font-size: 0.95rem;
            z-index: 9999;
            animation: slideIn 0.3s ease-out;
        `;

        // Add animation keyframes
        if (!document.getElementById('notification-styles')) {
            const styleSheet = document.createElement('style');
            styleSheet.id = 'notification-styles';
            styleSheet.textContent = `
                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateX(100px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                @keyframes slideOut {
                    from {
                        opacity: 1;
                        transform: translateX(0);
                    }
                    to {
                        opacity: 0;
                        transform: translateX(100px);
                    }
                }
            `;
            document.head.appendChild(styleSheet);
        }

        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(function () {
            notification.style.animation = 'slideOut 0.3s ease-out forwards';
            setTimeout(function () {
                notification.remove();
            }, 300);
        }, 3000);
    }
});
