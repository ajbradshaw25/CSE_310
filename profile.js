const profileForm = document.getElementById("profile-form");
const profileStatus = document.getElementById("profile-status");

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  profileStatus.textContent = "Saving profile...";

  const accessToken = localStorage.getItem("access_token");

  if (!accessToken) {
    window.location.href = "login.html";
    return;
  }

  const profile = {
    name: document.getElementById("name").value,
    school: document.getElementById("school").value,
    major: document.getElementById("major").value
  };

  try {
    const response = await fetch("http://127.0.0.1:8000/api/profile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`
      },
      body: JSON.stringify(profile)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not save profile");
    }

    profileStatus.textContent = "Profile saved!";

    setTimeout(() => {
      window.location.href = "preferences.html";
    }, 700);

  } catch (error) {
    console.error(error);
    profileStatus.textContent = error.message;
  }
});
