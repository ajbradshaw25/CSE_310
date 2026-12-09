async function loadMyGroupStats() {
  let token = getToken();
  if (token == null) {
    return;
  }

  let headers = { "Authorization": "Bearer " + token };

  try {
    let groupsResponse = await fetch(SERVER_URL + "/api/groups/my", { headers: headers });
    let groups = await groupsResponse.json();
    if (groupsResponse.ok) {
      document.getElementById("stat-groups").textContent = groups.length;
    }

    let scheduleResponse = await fetch(SERVER_URL + "/api/schedule", { headers: headers });
    let schedule = await scheduleResponse.json();
    if (scheduleResponse.ok == false) {
      return;
    }

    let sessionsThisWeek = 0;
    let upcoming = [];
    let afterToday = false;
    for (let i = 0; i < schedule.days.length; i++) {
      let day = schedule.days[i];
      sessionsThisWeek = sessionsThisWeek + day.sessions.length;
      if (day.is_today) {
        afterToday = true;
      }
      if (afterToday) {
        for (let j = 0; j < day.sessions.length; j++) {
          upcoming.push(day.sessions[j]);
        }
      }
    }

    document.getElementById("stat-sessions").textContent = sessionsThisWeek;
    document.getElementById("stat-unread").textContent = document.getElementById("unread-badge").textContent;

    let list = document.getElementById("session-list");
    if (upcoming.length == 0) {
      list.innerHTML = '<li class="empty-text">No more sessions this week.</li>';
      return;
    }

    let html = "";
    for (let i = 0; i < upcoming.length && i < 5; i++) {
      let session = upcoming[i];
      html = html +
        '<li class="session-item">' +
          '<div class="session-date">' +
            '<div class="session-day">' + session.day_name + "</div>" +
            '<div class="session-num">' + session.day_number + "</div>" +
          "</div>" +
          "<div>" +
            '<div class="session-name">' + session.name + "</div>" +
            '<div class="session-meta">' + session.time + " · " + session.class_name + "</div>" +
          "</div>" +
        "</li>";
    }
    list.innerHTML = html;
  } catch (error) {
    console.log("Could not load group stats", error);
  }
}

loadMyGroupStats();
