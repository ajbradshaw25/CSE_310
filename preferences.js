const preferencesForm = document.getElementById("preferences-form");
const preferencesStatus = document.getElementById("preferences-status");

preferencesForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  preferencesStatus.textContent = "Saving preferences...";

  const accessToken = localStorage.getItem("access_token");

  if (!accessToken) {
    window.location.href = "login.html";
    return;
  }

  const preference = {
    class_name: document.getElementById("class-name").value,
    section: document.getElementById("section").value,
    study_type: document.getElementById("study-type").value,
    availability: document.getElementById("availability").value
  };

  try {
    const response = await fetch("http://127.0.0.1:8000/api/preferences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`
      },
      body: JSON.stringify(preference)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not save preferences");
    }

    preferencesStatus.textContent = "Preferences saved!";

    setTimeout(() => {
      window.location.href = "index.html";
    }, 700);

  } catch (error) {
    console.error(error);
    preferencesStatus.textContent = error.message;
  }
});
