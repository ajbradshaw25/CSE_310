function makeMyGroupCard(group) {
  let nextSession = group.next_session;
  if (nextSession == "") {
    nextSession = group.times.join(", ") + " · " + group.location;
  }

  return (
    '<article class="my-group-card theme-' + group.theme + '">' +
      '<div class="card-tags">' +
        '<span class="card-subject">' + group.subject + "</span>" +
        '<span class="card-code">' + group.course + "</span>" +
      "</div>" +
      '<h3 class="card-title">' + group.name + "</h3>" +
      '<div class="next-session">' +
        '<i class="fa-regular fa-clock"></i>' +
        "<div>" +
          '<div class="next-label">Next session</div>' +
          '<div class="next-time">' + nextSession + "</div>" +
        "</div>" +
      "</div>" +
      '<div class="my-group-foot">' +
        '<div class="avatars">' + makeAvatars(group.member_details) + "</div>" +
        '<div class="foot-buttons">' +
          '<button class="btn-small leave-button" data-id="' + group.id + '">Leave</button>' +
          '<a class="btn-small" href="messages.html">Open chat</a>' +
        "</div>" +
      "</div>" +
    "</article>"
  );
}

function makeSessionItem(session) {
  return (
    '<li class="session-item">' +
      '<div class="session-date theme-' + session.theme + '">' +
        '<div class="session-day">' + session.day_name + "</div>" +
        '<div class="session-num">' + session.day_number + "</div>" +
      "</div>" +
      "<div>" +
        '<div class="session-name">' + session.name + "</div>" +
        '<div class="session-meta">' + session.time + " · " + session.location + "</div>" +
      "</div>" +
    "</li>"
  );
}

async function loadMyGroups() {
  let list = document.getElementById("my-group-list");
  let data = null;

  try {
    let response = await fetch(API + "/api/my-groups");
    data = await response.json();
  } catch (error) {
    showServerError(list);
    return;
  }

  document.getElementById("stat-groups").textContent = data.groups_joined;
  document.getElementById("stat-sessions").textContent = data.sessions_this_week;
  document.getElementById("stat-unread").textContent = data.unread_messages;

  if (data.groups.length == 0) {
    list.innerHTML = '<p class="empty-text">You have not joined any groups yet. Find one on the <a href="index.html">Find a Group</a> page!</p>';
  } else {
    let html = "";
    for (let i = 0; i < data.groups.length; i++) {
      html = html + makeMyGroupCard(data.groups[i]);
    }
    list.innerHTML = html;
  }

  let sessionList = document.getElementById("session-list");
  if (data.upcoming.length == 0) {
    sessionList.innerHTML = '<li class="empty-text">No sessions in the next 7 days.</li>';
  } else {
    let html = "";
    for (let i = 0; i < data.upcoming.length; i++) {
      html = html + makeSessionItem(data.upcoming[i]);
    }
    sessionList.innerHTML = html;
  }

  let leaveButtons = document.querySelectorAll(".leave-button");
  for (let i = 0; i < leaveButtons.length; i++) {
    leaveButtons[i].addEventListener("click", function () {
      leaveGroup(leaveButtons[i].getAttribute("data-id"));
    });
  }
}

async function leaveGroup(groupId) {
  if (confirm("Do you really want to leave this group?") == false) {
    return;
  }

  try {
    let response = await fetch(API + "/api/groups/" + groupId + "/leave", { method: "POST" });
    let result = await response.json();
    alert(result.message);
  } catch (error) {
    alert("Could not connect to the Python server.");
    return;
  }

  loadMyGroups();
}

loadMyGroups();
