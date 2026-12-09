const createGroupForm = document.getElementById("create-group-form");
const createGroupStatus = document.getElementById("create-group-status");

createGroupForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const accessToken = localStorage.getItem("access_token");

  if (!accessToken) {
    window.location.href = "login.html";
    return;
  }

  const group = {
    name: document.getElementById("group-name").value,
    class_name: document.getElementById("class-name").value,
    section: document.getElementById("section").value
  };

  createGroupStatus.textContent = "Creating group...";

  try {
    const response = await fetch("http://127.0.0.1:8000/api/groups", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`
      },
      body: JSON.stringify(group)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not create group");
    }

    createGroupStatus.textContent = "Group created!";

    setTimeout(() => {
      window.location.href = "my-groups.html";
    }, 700);
  } catch (error) {
    console.error(error);
    createGroupStatus.textContent = error.message;
  }
});
