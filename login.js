const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  loginStatus.textContent = "Logging in...";

  try {
    const response = await fetch("http://127.0.0.1:8000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Login failed");
    }

    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);

    const authHeaders = {
      "Authorization": `Bearer ${data.access_token}`
    };

    const profileResponse = await fetch(
      "http://127.0.0.1:8000/api/profile/me",
      { headers: authHeaders }
    );

    if (profileResponse.status === 404) {
      window.location.href = "profile.html";
      return;
    }

    if (!profileResponse.ok) {
      throw new Error("Could not check your profile");
    }

    const preferencesResponse = await fetch(
      "http://127.0.0.1:8000/api/preferences/me",
      { headers: authHeaders }
    );

    if (preferencesResponse.status === 404) {
      window.location.href = "preferences.html";
      return;
    }

    if (!preferencesResponse.ok) {
      throw new Error("Could not check your preferences");
    }

    window.location.href = "index.html";
  } catch (error) {
    loginStatus.textContent = error.message;
  }
});
