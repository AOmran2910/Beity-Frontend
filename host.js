const pageMessage = document.getElementById("pageMessage");
const formMessage = document.getElementById("formMessage");
const homesBody = document.getElementById("homesBody");
const homesMessage = document.getElementById("homesMessage");
const requestsBody = document.getElementById("requestsBody");
const requestsMessage = document.getElementById("requestsMessage");

async function loadMyHomes() {
  try {
    const res = await fetch(`${API}/listings/mine`, {
      method: "GET",
      credentials: "include"
    });

    if (res.status === 401) {
      window.location.href = "login.html";
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      pageMessage.textContent = data.message;
      return;
    }

    homesBody.innerHTML = "";

    if (data.data.length === 0) {
      homesBody.innerHTML = '<tr><td colspan="6" class="muted">You have not added any homes yet.</td></tr>';
      return;
    }

    data.data.forEach(listing => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${esc(listing.TITLE)}</td>
        <td>${esc(listing.LOCATION)}</td>
        <td>${esc(listing.PRICE_PER_NIGHT)} EGP</td>
        <td>${esc(listing.LICENSE_NUMBER)}</td>
        <td><span class="badge ${esc(listing.STATUS)}">${esc(listing.STATUS)}</span></td>
        <td><button class="small-btn red-btn" onclick="deleteHome(${Number(listing.ID)})">Delete</button></td>
      `;
      homesBody.appendChild(row);
    });
  } catch (err) {
    pageMessage.textContent = "Cannot connect to server";
  }
}

async function loadRequests() {
  try {
    const res = await fetch(`${API}/bookings/requests`, {
      method: "GET",
      credentials: "include"
    });

    const data = await res.json();

    if (!res.ok) {
      return;
    }

    requestsBody.innerHTML = "";

    if (data.data.length === 0) {
      requestsBody.innerHTML = '<tr><td colspan="7" class="muted">No booking requests yet.</td></tr>';
      return;
    }

    data.data.forEach(booking => {
      let buttons = "";

      if (booking.STATUS === "pending") {
        buttons = `
          <button class="small-btn" onclick="respond(${Number(booking.ID)}, 'confirmed')">Accept</button>
          <button class="small-btn red-btn" onclick="respond(${Number(booking.ID)}, 'declined')">Decline</button>
        `;
      }

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${esc(booking.TITLE)}</td>
        <td>${esc(booking.GUEST_NAME)}</td>
        <td>${esc(booking.CHECK_IN)} → ${esc(booking.CHECK_OUT)}</td>
        <td>${esc(booking.GUESTS)}</td>
        <td>${esc(booking.TOTAL_PRICE)} EGP</td>
        <td><span class="badge ${esc(booking.STATUS)}">${esc(booking.STATUS)}</span></td>
        <td>${buttons}</td>
      `;
      requestsBody.appendChild(row);
    });
  } catch (err) {
    pageMessage.textContent = "Cannot connect to server";
  }
}

document.getElementById("listingForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const listing = {
    title: document.getElementById("title").value.trim(),
    location: document.getElementById("location").value.trim(),
    licenseNumber: document.getElementById("licenseNumber").value.trim(),
    maxGuests: Number(document.getElementById("maxGuests").value),
    bedrooms: Number(document.getElementById("bedrooms").value),
    pricePerNight: Number(document.getElementById("pricePerNight").value),
    description: document.getElementById("description").value.trim()
  };

  try {
    const res = await fetch(`${API}/listings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(listing)
    });

    const data = await res.json();

    if (!res.ok) {
      formMessage.className = "message error";
      formMessage.textContent = data.message;
      return;
    }

    formMessage.className = "message success";
    formMessage.textContent = data.message;
    loadMyHomes();
  } catch (err) {
    formMessage.className = "message error";
    formMessage.textContent = "Cannot connect to server";
  }
});

async function deleteHome(id) {
  try {
    const res = await fetch(`${API}/listings/${id}`, {
      method: "DELETE",
      credentials: "include"
    });

    const data = await res.json();

    if (res.ok) {
      homesMessage.className = "message success";
      loadMyHomes();
    } else {
      homesMessage.className = "message error";
    }
    homesMessage.textContent = data.message;
  } catch (err) {
    pageMessage.textContent = "Cannot connect to server";
  }
}

async function respond(id, status) {
  try {
    const res = await fetch(`${API}/bookings/${id}/respond`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status: status })
    });

    const data = await res.json();

    if (res.ok) {
      requestsMessage.className = "message success";
    } else {
      requestsMessage.className = "message error";
    }
    requestsMessage.textContent = data.message;

    loadRequests();
  } catch (err) {
    pageMessage.textContent = "Cannot connect to server";
  }
}

loadMyHomes();
loadRequests();
