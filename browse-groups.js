const accessToken = localStorage.getItem("access_token");
const groupList = document.getElementById("available-group-list");

if (!accessToken) {
  window.location.href = "login.html";
} else {
  loadAvailableGroups();
}

async function loadAvailableGroups() {
  try {
    const response = await fetch("http://127.0.0.1:8000/api/groups/available", {
      headers: {
        "Authorization": `Bearer ${accessToken}`
      }
    });

    const groups = await response.json();

    if (!response.ok) {
      throw new Error(groups.detail || "Could not load groups");
    }

    if (groups.length === 0) {
      groupList.innerHTML = "<p>No available groups found.</p>";
      return;
    }

    groupList.innerHTML = groups.map(group => `
      <article class="my-group-card theme-purple">
        <div class="card-tags">
          <span class="card-subject">${group.class_name}</span>
          <span class="card-code">Section ${group.section || "-"}</span>
        </div>
        <h2 class="card-title">${group.name}</h2>
        <button class="btn-primary join-button" data-group-id="${group.id}">
          Join Group
        </button>
      </article>
    `).join("");

    document.querySelectorAll(".join-button").forEach(button => {
      button.addEventListener("click", () => joinGroup(button));
    });
  } catch (error) {
    console.error(error);
    groupList.innerHTML = `<p>${error.message}</p>`;
  }
}

async function joinGroup(button) {
  const groupId = button.dataset.groupId;
  button.disabled = true;
  button.textContent = "Joining...";

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/api/groups/${groupId}/join`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not join group");
    }

    button.textContent = "Joined!";
    setTimeout(() => {
      window.location.href = "my-groups.html";
    }, 700);
  } catch (error) {
    console.error(error);
    button.disabled = false;
    button.textContent = error.message;
  }
}
