async function getListings() {
    const result = document.getElementById('result');
    const location = document.getElementById('searchInput').value.trim();
    result.innerHTML = '<p class="placeholder">Loading homes...</p>';

    let url = `${API}/listings`;
    if (location) {
        url = `${API}/listings?location=${location}`;
    }

    try {
        const response = await fetch(url, {
            method: 'GET',
            credentials: 'include'
        });

        const data = await response.json();

        if (!response.ok) {
            result.innerHTML = `<p class="error">${esc(data.message)}</p>`;
            return;
        }

        if (data.data.length === 0) {
            result.innerHTML = '<p class="placeholder">No homes found.</p>';
            return;
        }

        result.innerHTML = '';

        data.data.forEach(listing => {
            const card = document.createElement('div');
            card.className = 'listing-card';
            card.innerHTML = `
                <span class="badge licensed">Licensed</span>
                <h3>${esc(listing.TITLE)}</h3>
                <p><strong>Place:</strong> ${esc(listing.LOCATION)}</p>
                <p><strong>Guests:</strong> up to ${esc(listing.MAX_GUESTS)} · <strong>Bedrooms:</strong> ${esc(listing.BEDROOMS)}</p>
                <p class="price">${esc(listing.PRICE_PER_NIGHT)} EGP <small>/ night</small></p>
                <button class="small-btn" onclick="viewHome(${Number(listing.ID)})">View details</button>
            `;
            result.appendChild(card);
        });

    } catch (error) {
        result.innerHTML = '<p class="error">Cannot connect to server. Is the backend running?</p>';
    }
}

async function viewHome(id) {
    await fetch(`${API}/listings/${id}`, {
        method: 'GET',
        credentials: 'include'
    });

    window.location.href = 'listing.html';
}

function showAll() {
    document.getElementById('searchInput').value = '';
    getListings();
}

async function getLastViewed() {
    const box = document.getElementById('lastViewed');

    try {
        const response = await fetch(`${API}/listings/last-viewed`, {
            method: 'GET',
            credentials: 'include'
        });

        if (!response.ok) {
            return;
        }

        const data = await response.json();
        const listing = data.data;

        box.innerHTML = `
            <strong>Last viewed:</strong>
            ${esc(listing.TITLE)}
            (${esc(listing.LOCATION)}, ${esc(listing.PRICE_PER_NIGHT)} EGP / night)
        `;
        box.innerHTML += ` <button class="small-btn" onclick="viewHome(${Number(listing.ID)})">Open</button>`;
        box.style.display = 'block';

    } catch (error) {
        box.style.display = 'none';
    }
}

getListings();
getLastViewed();
