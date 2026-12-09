let form = document.getElementById("create-form");
let message = document.getElementById("form-message");

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  let newGroup = {
    name: document.getElementById("name").value,
    course: document.getElementById("course").value,
    subject: document.getElementById("subject").value,
    description: document.getElementById("description").value,
    time: document.getElementById("day").value + " " + document.getElementById("hour").value,
    location: document.getElementById("location").value,
    max_members: document.getElementById("max-members").value,
  };

  if (newGroup.name.trim() == "" || newGroup.course.trim() == "") {
    message.textContent = "Please type a group name and a course code.";
    message.style.color = "#ff7a59";
    return;
  }

  try {
    let response = await fetch(API + "/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newGroup),
    });
    let result = await response.json();

    if (result.ok) {
      alert(result.message + "! You can see it in My Groups.");
      window.location.href = "my-groups.html";
    } else {
      message.textContent = result.message;
      message.style.color = "#ff7a59";
    }
  } catch (error) {
    message.textContent = "Could not connect to the Python server.";
    message.style.color = "#ff7a59";
  }
});
