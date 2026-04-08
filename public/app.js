document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const searchForm = document.getElementById('search-form');
    const resultsSection = document.getElementById('results-section');
    const tablesContainer = document.getElementById('tables-container');
    const bookingFormSection = document.getElementById('booking-form-section');
    const bookingForm = document.getElementById('booking-form');
    const successSection = document.getElementById('success-section');
    const loadingOverlay = document.getElementById('loading');
    const bookingSummary = document.getElementById('booking-summary');
    const cancelBtn = document.getElementById('cancel-btn');
    const bookAnotherBtn = document.getElementById('book-another-btn');

    // State
    let selectedTableId = null;
    let currentSearch = {
        date: '',
        time: '',
        guests: 2
    };

    // Set today as minimum date
    const dateInput = document.getElementById('date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;

    // Handle Search Submit
    searchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        currentSearch.date = document.getElementById('date').value;
        currentSearch.time = document.getElementById('time').value;
        currentSearch.guests = document.getElementById('guests').value;

        if (!currentSearch.date || !currentSearch.time || !currentSearch.guests) return;

        showLoading(true);
        bookingFormSection.classList.add('hidden');
        successSection.classList.add('hidden');
        selectedTableId = null;

        try {
            // Fetch available tables from backend
            const response = await fetch(`/api/tables/available?date=${currentSearch.date}&time=${currentSearch.time}&guests=${currentSearch.guests}`);
            if (!response.ok) throw new Error('Failed to fetch tables');
            
            const tables = await response.json();
            renderTables(tables);
            resultsSection.classList.remove('hidden');
        } catch (error) {
            console.error(error);
            alert('Error fetching available tables. Please try again.');
        } finally {
            showLoading(false);
        }
    });

    // Render Tables Grid
    function renderTables(tables) {
        tablesContainer.innerHTML = '';
        
        if (tables.length === 0) {
            tablesContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 2rem 0;">No tables available for this time. Please try a different time.</p>';
            return;
        }

        tables.forEach(table => {
            const card = document.createElement('div');
            card.className = 'table-card';
            card.innerHTML = `
                <h3>Table ${table.table_number}</h3>
                <p>Capacity: up to ${table.capacity} guests</p>
                <div class="mt-2" style="font-size: 0.8rem; color: #10b981;">✓ Available</div>
            `;
            
            card.addEventListener('click', () => {
                // Deselect others
                document.querySelectorAll('.table-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                selectedTableId = table.id;
                
                // Show booking form
                bookingSummary.innerHTML = `Booking <strong>Table ${table.table_number}</strong> for <strong>${currentSearch.guests} guests</strong> on <strong>${currentSearch.date} at ${currentSearch.time}</strong>.`;
                bookingFormSection.classList.remove('hidden');
                bookingFormSection.scrollIntoView({ behavior: 'smooth' });
            });
            
            tablesContainer.appendChild(card);
        });
    }

    // Handle Booking Form Submit
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!selectedTableId) {
            alert('Please select a table first.');
            return;
        }

        const guestName = document.getElementById('guest-name').value;
        const guestEmail = document.getElementById('guest-email').value;

        showLoading(true);

        try {
            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    table_id: selectedTableId,
                    guest_name: guestName,
                    guest_email: guestEmail,
                    date: currentSearch.date,
                    time: currentSearch.time,
                    guests_count: parseInt(currentSearch.guests)
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to book table');
            }

            // Success
            bookingForm.reset();
            searchForm.classList.add('hidden');
            resultsSection.classList.add('hidden');
            bookingFormSection.classList.add('hidden');
            successSection.classList.remove('hidden');
            successSection.scrollIntoView({ behavior: 'smooth' });

        } catch (error) {
            console.error(error);
            alert(`Error: ${error.message}`);
        } finally {
            showLoading(false);
        }
    });

    // Handle Cancel & Book Another
    cancelBtn.addEventListener('click', () => {
        bookingFormSection.classList.add('hidden');
        document.querySelectorAll('.table-card').forEach(c => c.classList.remove('selected'));
        selectedTableId = null;
    });

    bookAnotherBtn.addEventListener('click', () => {
        successSection.classList.add('hidden');
        searchForm.classList.remove('hidden');
        resultsSection.classList.add('hidden');
        selectedTableId = null;
    });

    function showLoading(show) {
        if (show) loadingOverlay.classList.remove('hidden');
        else loadingOverlay.classList.add('hidden');
    }
});
