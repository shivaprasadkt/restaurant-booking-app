document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const passwordInput = document.getElementById('admin-password');
    const loginError = document.getElementById('login-error');
    const loginSection = document.getElementById('login-section');
    const dashboardSection = document.getElementById('dashboard-section');
    const bookingsTableBody = document.getElementById('bookings-table-body');
    const loadingOverlay = document.getElementById('loading');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const password = passwordInput.value;
        
        if (password === 'Admin') { // Admin password check
            loginError.style.display = 'none';
            loginSection.classList.add('hidden');
            dashboardSection.classList.remove('hidden');
            fetchBookings();
        } else {
            loginError.style.display = 'block';
        }
    });

    async function fetchBookings() {
        loadingOverlay.classList.remove('hidden');
        try {
            const response = await fetch('/api/bookings');
            if (!response.ok) {
                throw new Error('Failed to fetch bookings');
            }
            const data = await response.json();
            renderBookings(data);
        } catch (error) {
            console.error('Error:', error);
            bookingsTableBody.innerHTML = `<tr><td colspan="7" style="padding: 1rem; text-align: center; color: #ef4444;">Could not load bookings. Ensure the server is online.</td></tr>`;
        } finally {
            loadingOverlay.classList.add('hidden');
        }
    }

    function renderBookings(bookings) {
        bookingsTableBody.innerHTML = '';
        if (bookings.length === 0) {
            bookingsTableBody.innerHTML = `<tr><td colspan="7" style="padding: 1rem; text-align: center;">No bookings found yet.</td></tr>`;
            return;
        }

        bookings.forEach(booking => {
            const row = document.createElement('tr');
            row.style.borderBottom = '1px solid var(--border-color)';
            
            // Highlight row on hover via JS (since we're adding styles inline)
            row.addEventListener('mouseenter', () => row.style.backgroundColor = 'rgba(255,255,255,0.05)');
            row.addEventListener('mouseleave', () => row.style.backgroundColor = 'transparent');
            
            row.innerHTML = `
                <td style="padding: 1rem; color: var(--text-muted);">#${booking.id}</td>
                <td style="padding: 1rem; font-weight: 600; color: var(--text-main);">${booking.guest_name}</td>
                <td style="padding: 1rem; color: #818cf8;">${booking.guest_email}</td>
                <td style="padding: 1rem;">${booking.date}</td>
                <td style="padding: 1rem;">${booking.time}</td>
                <td style="padding: 1rem; font-weight: bold;">Table ${booking.table_number || booking.table_id}</td>
                <td style="padding: 1rem;">${booking.guests_count} Guests</td>
            `;
            bookingsTableBody.appendChild(row);
        });
    }
});
