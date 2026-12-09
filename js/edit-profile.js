let days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
let hours = ["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM", "8 PM"];
let myTimes = [];

function makeTimeGrid() {
  let grid = document.getElementById("time-grid");
  let html = "<div></div>";

  for (let d = 0; d < days.length; d++) {
    html = html + '<div class="time-grid-head">' + days[d] + "</div>";
  }

  for (let h = 0; h < hours.length; h++) {
    html = html + '<div class="time-grid-hour">' + hours[h] + "</div>";
    for (let d = 0; d < days.length; d++) {
      let time = days[d] + " " + hours[h];
      let onClass = "";
      if (myTimes.includes(time)) {
        onClass = " is-on";
      }
      html = html + '<button type="button" class="time-cell' + onClass + '" data-time="' + time + '" title="' + time + '"></button>';
    }
  }

  grid.innerHTML = html;

  let cells = document.querySelectorAll(".time-cell");
  for (let i = 0; i < cells.length; i++) {
    cells[i].addEventListener("click", function () {
      let time = cells[i].getAttribute("data-time");
      if (myTimes.includes(time)) {
        myTimes.splice(myTimes.indexOf(time), 1);
        cells[i].classList.remove("is-on");
      } else {
        myTimes.push(time);
        cells[i].classList.add("is-on");
      }
    });
  }
}

async function loadForm() {
  let message = document.getElementById("form-message");
  try {
    let response = await fetch(API + "/api/me");
    let me = await response.json();

    document.getElementById("name").value = me.name;
    document.getElementById("major").value = me.major;
    document.getElementById("year").value = me.year;
    document.getElementById("courses").value = me.courses.join(", ");
    myTimes = me.times;
    makeTimeGrid();
  } catch (error) {
    message.textContent = "Could not connect to the Python server.";
    message.style.color = "#ff7a59";
  }
}

document.getElementById("profile-form").addEventListener("submit", async function (event) {
  event.preventDefault();
  let message = document.getElementById("form-message");

  let courseList = document.getElementById("courses").value.split(",");

  let newProfile = {
    name: document.getElementById("name").value,
    major: document.getElementById("major").value,
    year: document.getElementById("year").value,
    courses: courseList,
    times: myTimes,
  };

  try {
    let response = await fetch(API + "/api/me", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProfile),
    });
    let result = await response.json();

    message.textContent = result.message;
    if (result.ok) {
      message.style.color = "#2aa889";
      loadProfile();
      loadNotifications();
    } else {
      message.style.color = "#ff7a59";
    }
  } catch (error) {
    message.textContent = "Could not connect to the Python server.";
    message.style.color = "#ff7a59";
  }
});

loadForm();
