const signupForm = document.getElementById("signup-form");
const signupStatus = document.getElementById("signup-status");

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  signupStatus.textContent = "Creating account...";

  try {
    const response = await fetch("http://127.0.0.1:8000/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Sign up failed");
    }

    if (data.session_created) {
      signupStatus.textContent = "Account created!";
      window.location.href = "profile.html";
    } else {
      signupStatus.textContent =
        "Account created. Check your email, confirm your account, then sign in.";
    }
  } catch (error) {
    console.error(error);
    signupStatus.textContent = error.message;
  }
});
