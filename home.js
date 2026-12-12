const welcomeText = document.getElementById("welcomeText");
const roleText = document.getElementById("roleText");
const logoutBtn = document.getElementById("logoutBtn");
const hostBtn = document.getElementById("hostBtn");
const adminBtn = document.getElementById("adminBtn");
const bookingsBody = document.getElementById("bookingsBody");
const bookingsMessage = document.getElementById("bookingsMessage");

async function loadUser() {
  try {
    const res = await fetch(`${API}/auth/me`, {
      method: "GET",
      credentials: "include"
    });

    if (res.status === 401) {
      window.location.href = "login.html";
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      welcomeText.textContent = data.message;
      return;
    }

    welcomeText.textContent = "Welcome " + data.user.USERNAME;
    roleText.textContent = data.user.EMAIL + " (" + data.user.ROLE + ")";
    logoutBtn.style.display = "inline-block";

    if (data.user.ROLE === "host") {
      hostBtn.style.display = "inline-block";
    }

    if (data.user.ROLE === "admin") {
      adminBtn.style.display = "inline-block";
    }

    loadBookings();
  } catch (err) {
    welcomeText.textContent = "Cannot connect to server";
  }
}

async function loadBookings() {
  try {
    const res = await fetch(`${API}/bookings`, {
      method: "GET",
      credentials: "include"
    });

    const data = await res.json();

    if (!res.ok) {
      bookingsMessage.className = "message error";
      bookingsMessage.textContent = data.message;
      return;
    }

    bookingsBody.innerHTML = "";

    if (data.data.length === 0) {
      bookingsBody.innerHTML = '<tr><td colspan="7" class="muted">You have no bookings yet.</td></tr>';
      return;
    }

    data.data.forEach(booking => {
      let cancelButton = "";

      if (booking.STATUS === "pending" || booking.STATUS === "confirmed") {
        cancelButton = `<button class="small-btn red-btn" onclick="cancelBooking(${Number(booking.ID)})">Cancel</button>`;
      }

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${esc(booking.TITLE)}<br><small>${esc(booking.LOCATION)}</small></td>
        <td>${esc(booking.CHECK_IN)}</td>
        <td>${esc(booking.CHECK_OUT)}</td>
        <td>${esc(booking.GUESTS)}</td>
        <td>${esc(booking.TOTAL_PRICE)} EGP</td>
        <td><span class="badge ${esc(booking.STATUS)}">${esc(booking.STATUS)}</span></td>
        <td>${cancelButton}</td>
      `;
      bookingsBody.appendChild(row);
    });
  } catch (err) {
    bookingsMessage.className = "message error";
    bookingsMessage.textContent = "Cannot connect to server";
  }
}

async function cancelBooking(id) {
  try {
    const res = await fetch(`${API}/bookings/${id}/cancel`, {
      method: "PATCH",
      credentials: "include"
    });

    const data = await res.json();

    if (res.ok) {
      bookingsMessage.className = "message success";
    } else {
      bookingsMessage.className = "message error";
    }
    bookingsMessage.textContent = data.message;

    loadBookings();
  } catch (err) {
    bookingsMessage.className = "message error";
    bookingsMessage.textContent = "Cannot connect to server";
  }
}

logoutBtn.addEventListener("click", async () => {
  await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" });
  window.location.href = "login.html";
});

loadUser();
