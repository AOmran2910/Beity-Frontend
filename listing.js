let listingId = 0;

const details = document.getElementById('details');
const message = document.getElementById('message');
const bookBtn = document.getElementById('bookBtn');
const bookingMessage = document.getElementById('bookingMessage');

async function loadListing() {
    try {
        const response = await fetch(`${API}/listings/last-viewed`, {
            method: 'GET',
            credentials: 'include'
        });

        const data = await response.json();

        if (!response.ok) {
            details.innerHTML = '<p class="error">No home selected. Go back and choose a home.</p>';
            return;
        }

        const listing = data.data;
        listingId = listing.ID;

        details.innerHTML = `
            <span class="badge licensed">Licensed · ${esc(listing.LICENSE_NUMBER)}</span>
            <h2>${esc(listing.TITLE)}</h2>
            <p class="muted">${esc(listing.LOCATION)} · Hosted by ${esc(listing.HOST_NAME)}</p>
            <p>${esc(listing.DESCRIPTION)}</p>
            <p><strong>Guests:</strong> up to ${esc(listing.MAX_GUESTS)} · <strong>Bedrooms:</strong> ${esc(listing.BEDROOMS)}</p>
            <p class="price">${esc(listing.PRICE_PER_NIGHT)} EGP <small>/ night</small></p>
        `;

    } catch (error) {
        details.innerHTML = '<p class="error">Cannot connect to server. Is the backend running?</p>';
    }
}

document.getElementById('availabilityForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const checkIn = document.getElementById('checkIn').value;
    const checkOut = document.getElementById('checkOut').value;
    const guests = document.getElementById('guests').value;

    bookBtn.style.display = 'none';
    bookingMessage.textContent = '';

    if (!checkIn || !checkOut || !guests) {
        message.className = 'message error';
        message.textContent = 'Please choose both dates and the number of guests.';
        return;
    }

    try {
        const response = await fetch(`${API}/listings/${listingId}/availability?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`, {
            method: 'GET',
            credentials: 'include'
        });

        const data = await response.json();

        if (!response.ok || !data.available) {
            message.className = 'message error';
            message.textContent = data.message;
            return;
        }

        message.className = 'message success';
        message.textContent = `Available! ${data.nights} night(s) × ${data.pricePerNight} EGP = ${data.totalPrice} EGP`;
        bookBtn.style.display = 'inline-block';

    } catch (error) {
        message.className = 'message error';
        message.textContent = 'Cannot connect to server. Is the backend running?';
    }
});

bookBtn.addEventListener('click', async () => {
    const booking = {
        listingId: listingId,
        checkIn: document.getElementById('checkIn').value,
        checkOut: document.getElementById('checkOut').value,
        guests: Number(document.getElementById('guests').value)
    };

    try {
        const response = await fetch(`${API}/bookings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(booking)
        });

        const data = await response.json();

        if (response.status === 401) {
            bookingMessage.className = 'message error';
            bookingMessage.innerHTML = 'Please <a href="login.html">log in</a> first to book this home.';
            return;
        }

        if (!response.ok) {
            bookingMessage.className = 'message error';
            bookingMessage.textContent = data.message;
            return;
        }

        bookBtn.style.display = 'none';
        bookingMessage.className = 'message success';
        bookingMessage.innerHTML = `Booking request sent (total ${esc(data.data.totalPrice)} EGP). The host will answer soon. See it in <a href="home.html">My Account</a>.`;

    } catch (error) {
        bookingMessage.className = 'message error';
        bookingMessage.textContent = 'Cannot connect to server. Is the backend running?';
    }
});

loadListing();
