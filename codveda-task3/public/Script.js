async function fetchUsers() {
  const response = await fetch("/api/users");
  const users = await response.json();

  const container = document.getElementById("user-container");
  container.innerHTML = "";

  users.forEach(u => {
    const div = document.createElement("div");
    div.innerHTML = `<p><b>${u.name}</b> - ${u.email}</p>`;
    container.appendChild(div);
  });
}

fetchUsers();
