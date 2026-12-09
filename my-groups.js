const accessToken = localStorage.getItem("access_token");
const groupList = document.getElementById("my-group-list");

if (!accessToken) {
  window.location.href = "login.html";
} else {
  loadMyGroups();
}

async function loadMyGroups() {
  try {
    const response = await fetch("http://127.0.0.1:8000/api/groups/my", {
      headers: {
        "Authorization": `Bearer ${accessToken}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not load groups");
    }

    if (data.length === 0) {
      groupList.innerHTML = "<p>You have not joined any groups yet.</p>";
      return;
    }

    groupList.innerHTML = data.map(group => `
      <article class="my-group-card theme-purple">
        <div class="card-tags">
          <span class="card-subject">${group.class_name}</span>
          <span class="card-code">Section ${group.section || "-"}</span>
        </div>
        <h3 class="card-title">${group.name}</h3>
        <div class="my-group-foot">
          <div class="avatars" data-members-for="${group.id}"></div>
          <div>
            <a class="btn-small" href="browse-groups.html">Find groups</a>
            <button class="btn-small leave-button" data-group-id="${group.id}">
              Leave
            </button>
          </div>
        </div>
      </article>
    `).join("");

    document.querySelectorAll(".leave-button").forEach(button => {
      button.addEventListener("click", () => leaveGroup(button));
    });

    data.forEach(group => loadMembers(group.id));
  } catch (error) {
    console.error(error);
    groupList.innerHTML = `<p>${error.message}</p>`;
  }
}

async function loadMembers(groupId) {
  const box = document.querySelector(`[data-members-for="${groupId}"]`);

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/api/groups/${groupId}/members`,
      {
        headers: {
          "Authorization": `Bearer ${accessToken}`
        }
      }
    );

    const members = await response.json();

    if (!response.ok) {
      throw new Error(members.detail || "Could not load members");
    }

    box.innerHTML = makeAvatars(members);
  } catch (error) {
    console.error(error);
  }
}

async function leaveGroup(button) {
  const groupId = button.dataset.groupId;

  if (!confirm("Leave this study group?")) {
    return;
  }

  button.disabled = true;
  button.textContent = "Leaving...";

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/api/groups/${groupId}/leave`,
      {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${accessToken}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not leave group");
    }

    loadMyGroups();
  } catch (error) {
    console.error(error);
    button.disabled = false;
    button.textContent = error.message;
  }
}
