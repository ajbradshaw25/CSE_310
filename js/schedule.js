let weekNumber = 0;

function getTheme(groupId) {
  let themes = ["purple", "orange", "green"];
  return themes[groupId % 3];
}

function makeSessionCard(session) {
  let sectionText = "";
  if (session.section != "") {
    sectionText = '<span class="card-code">Section ' + session.section + "</span>";
  }

  return (
    '<article class="session-card theme-' + getTheme(session.group_id) + '">' +
      '<div class="session-date">' +
        '<div class="session-day">' + session.day_name + "</div>" +
        '<div class="session-num">' + session.day_number + "</div>" +
      "</div>" +
      '<div class="session-body">' +
        '<div class="card-tags">' +
          '<span class="card-subject">' + session.class_name + "</span>" +
          sectionText +
        "</div>" +
        '<h3 class="session-title">' + session.name + "</h3>" +
        '<div class="session-info">' +
          '<span><i class="fa-regular fa-clock"></i>' + session.time + "</span>" +
        "</div>" +
      "</div>" +
      '<div class="session-actions">' +
        '<div class="avatars">' + makeAvatars(session.member_details) + "</div>" +
        '<a class="btn-small" href="messages.html"><i class="fa-regular fa-message"></i> Chat</a>' +
      "</div>" +
    "</article>"
  );
}

async function loadSchedule() {
  let area = document.getElementById("session-area");
  let data = null;

  let token = getToken();
  if (token == null) {
    window.location.href = "login.html";
    return;
  }

  try {
    let response = await fetch(SERVER_URL + "/api/schedule?week=" + weekNumber, {
      headers: { "Authorization": "Bearer " + token }
    });
    data = await response.json();
    if (response.ok == false) {
      showServerError(area, data.detail || "Could not load your schedule.");
      return;
    }
  } catch (error) {
    showServerError(area);
    return;
  }

  document.getElementById("week-label").textContent = data.week_label;

  let stripHtml = "";
  for (let i = 0; i < data.days.length; i++) {
    let day = data.days[i];
    let todayClass = "";
    if (day.is_today) {
      todayClass = " is-today";
    }

    let dots = "";
    for (let j = 0; j < day.sessions.length; j++) {
      dots = dots + '<span class="dot theme-' + getTheme(day.sessions[j].group_id) + '"></span>';
    }

    let clickClass = "";
    if (day.sessions.length > 0) {
      clickClass = " has-sessions";
    }

    stripHtml = stripHtml +
      '<div class="day' + todayClass + clickClass + '" data-index="' + i + '">' +
        '<div class="day-name">' + day.day_name + "</div>" +
        '<div class="day-num">' + day.day_number + "</div>" +
        '<div class="day-dots">' + dots + "</div>" +
      "</div>";
  }
  document.getElementById("day-strip").innerHTML = stripHtml;

  let sessionHtml = "";
  for (let i = 0; i < data.days.length; i++) {
    let day = data.days[i];
    if (day.sessions.length == 0) {
      continue;
    }

    sessionHtml = sessionHtml +
      '<section class="day-group" id="day-' + i + '">' +
        '<div class="group-head">' +
          '<h2 class="group-title">' + day.title + "</h2>" +
          '<span class="group-date">' + day.date_text + "</span>" +
        "</div>";

    for (let j = 0; j < day.sessions.length; j++) {
      sessionHtml = sessionHtml + makeSessionCard(day.sessions[j]);
    }

    sessionHtml = sessionHtml + "</section>";
  }

  if (sessionHtml == "") {
    sessionHtml = '<p class="empty-text">No study sessions this week. Join a group on the Browse Groups page, and add your free times on the preferences page.</p>';
  }

  area.innerHTML = sessionHtml;

  let dayBoxes = document.querySelectorAll(".day.has-sessions");
  for (let i = 0; i < dayBoxes.length; i++) {
    dayBoxes[i].addEventListener("click", function () {
      let section = document.getElementById("day-" + dayBoxes[i].getAttribute("data-index"));
      if (section != null) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
        section.classList.remove("is-flash");
        void section.offsetWidth;
        section.classList.add("is-flash");
      }
    });
  }
}

document.getElementById("prev-week").addEventListener("click", function () {
  weekNumber = weekNumber - 1;
  loadSchedule();
});

document.getElementById("next-week").addEventListener("click", function () {
  weekNumber = weekNumber + 1;
  loadSchedule();
});

document.getElementById("this-week").addEventListener("click", function () {
  weekNumber = 0;
  loadSchedule();
});

loadSchedule();
