const pageMessage = document.getElementById("pageMessage");
const reviewMessage = document.getElementById("reviewMessage");
const pendingBody = document.getElementById("pendingBody");
const usersMessage = document.getElementById("usersMessage");
const usersBody = document.getElementById("usersBody");
const logsBody = document.getElementById("logsBody");

async function loadPending() {
  try {
    const res = await fetch(`${API}/listings/pending`, {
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

    pendingBody.innerHTML = "";

    if (data.data.length === 0) {
      pendingBody.innerHTML = '<tr><td colspan="6" class="muted">No homes are waiting for review.</td></tr>';
      return;
    }

    data.data.forEach(listing => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${esc(listing.TITLE)}</td>
        <td>${esc(listing.LOCATION)}</td>
        <td>${esc(listing.HOST_NAME)}<br><small>${esc(listing.HOST_EMAIL)}</small></td>
        <td>${esc(listing.LICENSE_NUMBER)}</td>
        <td>${esc(listing.PRICE_PER_NIGHT)} EGP</td>
        <td>
          <button class="small-btn" onclick="reviewHome(${Number(listing.ID)}, 'approved')">Approve</button>
          <button class="small-btn red-btn" onclick="reviewHome(${Number(listing.ID)}, 'rejected')">Reject</button>
        </td>
      `;
      pendingBody.appendChild(row);
    });
  } catch (err) {
    pageMessage.textContent = "Cannot connect to server";
  }
}

async function reviewHome(id, status) {
  try {
    const res = await fetch(`${API}/listings/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status: status })
    });

    const data = await res.json();

    if (res.ok) {
      reviewMessage.className = "message success";
    } else {
      reviewMessage.className = "message error";
    }
    reviewMessage.textContent = data.message;

    loadPending();
  } catch (err) {
    pageMessage.textContent = "Cannot connect to server";
  }
}

async function loadUsers() {
  try {
    const res = await fetch(`${API}/users`, {
      method: "GET",
      credentials: "include"
    });

    const data = await res.json();

    if (!res.ok) {
      return;
    }

    usersBody.innerHTML = "";

    data.data.forEach(user => {
      const id = Number(user.ID);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${id}</td>
        <td>${esc(user.USERNAME)}</td>
        <td>${esc(user.EMAIL)}</td>
        <td>
          <select id="role-${id}">
            <option value="guest">guest</option>
            <option value="host">host</option>
            <option value="admin">admin</option>
          </select>
        </td>
        <td>
          <button class="small-btn" onclick="saveRole(${id})">Save Role</button>
          <button class="small-btn red-btn" onclick="deleteUser(${id})">Delete</button>
        </td>
      `;
      usersBody.appendChild(row);
      document.getElementById(`role-${id}`).value = user.ROLE;
    });
  } catch (err) {
    pageMessage.textContent = "Cannot connect to server";
  }
}

async function saveRole(id) {
  const role = document.getElementById(`role-${id}`).value;

  try {
    const res = await fetch(`${API}/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ role: role })
    });

    const data = await res.json();

    if (res.ok) {
      usersMessage.className = "message success";
    } else {
      usersMessage.className = "message error";
    }
    usersMessage.textContent = data.message;

    loadUsers();
  } catch (err) {
    pageMessage.textContent = "Cannot connect to server";
  }
}

async function deleteUser(id) {
  try {
    const res = await fetch(`${API}/users/${id}`, {
      method: "DELETE",
      credentials: "include"
    });

    const data = await res.json();

    if (res.ok) {
      usersMessage.className = "message success";
    } else {
      usersMessage.className = "message error";
    }
    usersMessage.textContent = data.message;

    loadUsers();
  } catch (err) {
    pageMessage.textContent = "Cannot connect to server";
  }
}

document.getElementById("userForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const user = {
    username: document.getElementById("newName").value.trim(),
    email: document.getElementById("newEmail").value.trim(),
    password: document.getElementById("newPassword").value,
    role: document.getElementById("newRole").value
  };

  try {
    const res = await fetch(`${API}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(user)
    });

    const data = await res.json();

    if (!res.ok) {
      usersMessage.className = "message error";
      usersMessage.textContent = data.message;
      return;
    }

    usersMessage.className = "message success";
    usersMessage.textContent = data.message;
    loadUsers();
  } catch (err) {
    pageMessage.textContent = "Cannot connect to server";
  }
});

async function loadLogs() {
  try {
    const res = await fetch(`${API}/users/logs`, {
      method: "GET",
      credentials: "include"
    });

    const data = await res.json();

    if (!res.ok) {
      return;
    }

    logsBody.innerHTML = "";

    data.data.forEach(log => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${esc(log.CREATED_AT)}</td>
        <td>${esc(log.EVENT)}</td>
        <td>${esc(log.USER_ID || "-")}</td>
        <td>${esc(log.EMAIL || "-")}</td>
        <td>${esc(log.IP_ADDRESS)}</td>
      `;
      logsBody.appendChild(row);
    });
  } catch (err) {
    pageMessage.textContent = "Cannot connect to server";
  }
}

loadPending();
loadUsers();
loadLogs();
