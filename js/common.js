const SERVER_URL = "http://127.0.0.1:8000";

function getToken() {
  return localStorage.getItem("access_token");
}

function getInitials(name) {
  let parts = name.split(" ");
  let initials = "";
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].length > 0) {
      initials = initials + parts[i][0].toUpperCase();
    }
  }
  if (initials.length > 2) {
    initials = initials.substring(0, 2);
  }
  return initials;
}

function makeAvatars(members) {
  let html = "";
  for (let i = 0; i < members.length; i++) {
    let member = members[i];
    let color = "avatar-yellow";
    if (i % 2 == 1) {
      color = "avatar-lilac";
    }

    let extraClass = "";
    let title = member.name;
    if (member.shares_time) {
      extraClass = " avatar-match";
      title = member.name + " (free at the same time as you)";
    }
    if (member.is_me) {
      title = member.name + " (you)";
    }

    html = html + '<span class="avatar ' + color + extraClass + '" data-user-id="' + member.user_id + '" title="' + title + '">' + getInitials(member.name) + "</span>";
  }
  return html;
}

function showServerError(element, message) {
  if (message == null) {
    message = 'Could not connect to the Python server. Start it with <b>fastapi dev app/main.py</b> and reload this page.';
  }
  element.innerHTML = '<p class="server-error">' + message + "</p>";
}

async function loadProfile() {
  let card = document.getElementById("profile-card");
  if (card == null) {
    return;
  }

  let token = getToken();
  if (token == null) {
    card.innerHTML = '<div class="profile-row"><div class="profile-name">Sign in</div></div>';
    card.onclick = function () {
      window.location.href = "login.html";
    };
    return;
  }

  card.onclick = function () {
    window.location.href = "profile.html";
  };

  try {
    let response = await fetch(SERVER_URL + "/api/profile/me", {
      headers: { "Authorization": "Bearer " + token }
    });

    if (response.status == 404) {
      card.innerHTML = '<div class="profile-row"><div class="profile-name">Create your profile</div></div>';
      return;
    }

    let me = await response.json();

    if (response.ok == false) {
      card.innerHTML = '<div class="profile-row"><div class="profile-name">Sign in again</div></div>';
      card.onclick = function () {
        window.location.href = "login.html";
      };
      return;
    }

    card.innerHTML =
      '<div class="profile-row">' +
        '<div class="avatar avatar-lg avatar-yellow">' + getInitials(me.name) + "</div>" +
        "<div>" +
          '<div class="profile-name">' + me.name + "</div>" +
          '<div class="profile-meta">' + me.major + " · " + me.school + "</div>" +
        "</div>" +
      "</div>";
  } catch (error) {
    console.log("Could not load profile", error);
  }
}

function setUpProfileCard() {
  let card = document.getElementById("profile-card");
  if (card == null) {
    return;
  }
  card.classList.add("profile-link");
  card.title = "Edit your profile";
}

let bellPanelOpen = false;

async function loadNotifications() {
  let bell = document.querySelector(".bell-button");
  if (bell == null) {
    return;
  }

  let panel = document.getElementById("bell-panel");
  let comingUp = [];
  let token = getToken();

  if (token != null) {
    try {
      let response = await fetch(SERVER_URL + "/api/schedule", {
        headers: { "Authorization": "Bearer " + token }
      });
      let data = await response.json();

      if (response.ok) {
        for (let i = 0; i < data.days.length; i++) {
          let day = data.days[i];
          if (day.is_today || day.is_tomorrow) {
            for (let j = 0; j < day.sessions.length; j++) {
              comingUp.push(day.title + " " + day.sessions[j].time + ": " + day.sessions[j].name);
            }
          }
        }
      }
    } catch (error) {
      console.log("Could not load notifications", error);
    }
  }

  let dot = bell.querySelector(".bell-dot");
  if (dot != null) {
    if (comingUp.length > 0) {
      dot.style.display = "block";
    } else {
      dot.style.display = "none";
    }
  }

  if (panel == null) {
    return;
  }

  let html = '<div class="bell-panel-title">Notifications</div>';

  if (token == null) {
    html = html + '<div class="bell-item">Sign in to see your study sessions.</div>';
  } else if (comingUp.length == 0) {
    html = html + '<div class="bell-item">No study sessions today or tomorrow.</div>';
  } else {
    html = html + '<div class="bell-panel-sub">Coming up</div>';
    for (let i = 0; i < comingUp.length; i++) {
      html = html +
        '<div class="bell-item">' +
          '<i class="fa-regular fa-calendar"></i>' +
          "<div><div>" + comingUp[i] + "</div></div>" +
        "</div>";
    }
  }

  panel.innerHTML = html;
}

function setUpBell() {
  let bell = document.querySelector(".bell-button");
  if (bell == null) {
    return;
  }

  let panel = document.createElement("div");
  panel.id = "bell-panel";
  panel.className = "bell-panel";
  bell.parentElement.classList.add("has-bell-panel");
  bell.parentElement.appendChild(panel);

  bell.addEventListener("click", async function (event) {
    event.stopPropagation();
    if (bellPanelOpen) {
      panel.style.display = "none";
      bellPanelOpen = false;
      return;
    }

    await loadNotifications();
    panel.style.display = "block";
    bellPanelOpen = true;
  });

  panel.addEventListener("click", function (event) {
    event.stopPropagation();
  });

  document.addEventListener("click", function () {
    if (bellPanelOpen) {
      panel.style.display = "none";
      bellPanelOpen = false;
    }
  });
}

function closeMemberModal() {
  let modal = document.getElementById("member-modal");
  if (modal != null) {
    modal.remove();
  }
}

function makeChips(list, highlightList) {
  if (list.length == 0) {
    return '<span class="member-empty">Nothing yet</span>';
  }
  let html = "";
  for (let i = 0; i < list.length; i++) {
    let chipClass = "chip";
    if (highlightList.includes(list[i])) {
      chipClass = "chip chip-match";
    }
    html = html + '<span class="' + chipClass + '">' + list[i] + "</span>";
  }
  return html;
}

async function openMemberModal(userId) {
  closeMemberModal();

  let modal = document.createElement("div");
  modal.id = "member-modal";
  modal.className = "modal-back";
  modal.innerHTML = '<div class="modal-box"><p>Loading...</p></div>';
  document.body.appendChild(modal);

  modal.addEventListener("click", function (event) {
    if (event.target == modal) {
      closeMemberModal();
    }
  });

  let person = null;
  try {
    let response = await fetch(SERVER_URL + "/api/students/" + encodeURIComponent(userId), {
      headers: { "Authorization": "Bearer " + getToken() }
    });
    person = await response.json();
    if (response.ok == false) {
      modal.querySelector(".modal-box").innerHTML = "<p>" + (person.detail || "Could not load this profile.") + "</p>";
      return;
    }
  } catch (error) {
    modal.querySelector(".modal-box").innerHTML = "<p>Could not connect to the Python server.</p>";
    return;
  }

  let youText = "";
  if (person.is_me) {
    youText = ' <span class="chip">You</span>';
  }

  let sharedText = "";
  if (person.is_me == false) {
    if (person.shared_times.length > 0) {
      sharedText = '<div class="member-shared"><i class="fa-solid fa-circle-check"></i> You are both free: ' + person.shared_times.join(", ") + "</div>";
    } else {
      sharedText = '<div class="member-shared member-shared-none">You do not have any free time in common.</div>';
    }
  }

  modal.querySelector(".modal-box").innerHTML =
    '<button class="modal-close" id="modal-close"><i class="fa-solid fa-xmark"></i></button>' +
    '<div class="profile-row">' +
      '<div class="avatar avatar-lg avatar-yellow">' + getInitials(person.name) + "</div>" +
      "<div>" +
        '<div class="member-name">' + person.name + youText + "</div>" +
        '<div class="profile-meta">' + person.major + " · " + person.school + "</div>" +
      "</div>" +
    "</div>" +
    sharedText +
    '<div class="member-label">Classes</div>' +
    '<div class="chips">' + makeChips(person.classes, []) + "</div>" +
    '<div class="member-label">Free times</div>' +
    '<div class="chips">' + makeChips(person.times, person.shared_times) + "</div>" +
    '<div class="member-label">Groups</div>' +
    '<div class="chips">' + makeChips(person.groups, []) + "</div>";

  document.getElementById("modal-close").addEventListener("click", function () {
    closeMemberModal();
  });
}

document.addEventListener("click", function (event) {
  let target = event.target.closest("[data-user-id]");
  if (target != null) {
    event.stopPropagation();
    event.preventDefault();
    openMemberModal(target.getAttribute("data-user-id"));
  }
}, true);

document.addEventListener("keydown", function (event) {
  if (event.key == "Escape") {
    closeMemberModal();
  }
});

loadProfile();
setUpProfileCard();
setUpBell();
loadNotifications();
