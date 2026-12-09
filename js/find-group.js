let allGroups = [];
let selectedGroupId = null;
let currentFilter = "All";

function makeGroupCard(group) {
  let selectedClass = "";
  if (group.id == selectedGroupId) {
    selectedClass = " is-selected";
  }

  return (
    '<div class="group-card' + selectedClass + '" data-id="' + group.id + '">' +
            '<div class="card-body">' +
        '<div class="card-tags">' +
          '<span class="card-subject">' + group.subject + "</span>" +
          '<span class="card-code">' + group.course + "</span>" +
        "</div>" +
        '<h3 class="card-title">' + group.name + "</h3>" +
        '<p class="card-desc">' + group.description + "</p>" +
        '<div class="card-meta">' +
          '<span>' + group.times.join(", ") + "</span>" +
          '<span><i class="fa-solid fa-location-dot"></i>' + group.location + "</span>" +
        "</div>" +
      "</div>" +
      '<div class="card-side">' +
        "<div>" +
          '<div class="match-label">Match</div>' +
          '<div class="match-value">' + group.match + "%</div>" +
        "</div>" +
        '<div class="member-row">' +
          '<div class="avatars">' + makeAvatars(group.member_details) + "</div>" +
          '<span class="member-count">' + group.members.length + " / " + group.max_members + "</span>" +
        "</div>" +
      "</div>" +
    "</div>"
  );
}

function makeMemberList(members) {
  let html = '<ul class="member-list">';
  for (let i = 0; i < members.length; i++) {
    let member = members[i];
    let yearText = "";
    if (member.year > 0) {
      yearText = " · Year " + member.year;
    }
    let matchText = "";
    if (member.shares_time) {
      matchText = '<span class="match-tag"><i class="fa-solid fa-circle-check"></i> Free same time</span>';
    }
    html = html +
      '<li class="member-item" data-name="' + member.name + '">' +
        '<span class="avatar avatar-yellow">' + getInitials(member.name) + "</span>" +
        "<div>" +
          '<div class="member-item-name">' + member.name + "</div>" +
          '<div class="member-item-meta">' + member.major + yearText + "</div>" +
        "</div>" +
        matchText +
      "</li>";
  }
  html = html + "</ul>";
  return html;
}

function showDetail(group) {
  let detail = document.getElementById("detail");

  if (group == null) {
    detail.className = "detail theme-purple";
    detail.innerHTML = '<div class="detail-stripe"></div><div class="detail-inner"><p class="detail-desc">No group selected.</p></div>';
    return;
  }

  detail.className = "detail theme-" + group.theme;

  let sharedText = "No shared times with you";
  if (group.shared_times.length > 0) {
    sharedText = "Shared availability: " + group.shared_times.join(", ");
  }

  let spotsText = group.spots_left + " spots remaining";
  if (group.spots_left == 1) {
    spotsText = "1 spot remaining";
  }

  let button = '<button class="btn-primary btn-block" id="join-button">Request to Join</button>';
  if (group.spots_left <= 0) {
    spotsText = "This group is full";
    button = '<button class="btn-primary btn-block" disabled>Group is full</button>';
  }

  detail.innerHTML =
    '<div class="detail-stripe"></div>' +
    '<div class="detail-inner">' +
      '<div class="detail-top">' +
                '<span class="match-pill">' + group.match + "% match</span>" +
      "</div>" +
      '<div class="detail-subject">' + group.subject + " · " + group.course + "</div>" +
      '<h3 class="detail-title">' + group.name + "</h3>" +
      '<p class="detail-desc">' + group.description + "</p>" +
      '<ul class="detail-facts">' +
        '<li>' + group.times.join(", ") + "</li>" +
        '<li>' + sharedText + "</li>" +
        '<li>' + group.location + "</li>" +
        '<li>' + spotsText + "</li>" +
      "</ul>" +
      '<div class="detail-members-label">Members</div>' +
      '<div class="detail-members">' +
        '<div class="avatars">' + makeAvatars(group.member_details) + "</div>" +
        '<span class="member-count">' + group.members.length + " / " + group.max_members + "</span>" +
      "</div>" +
      '<div class="detail-members-label">Member list</div>' +
      makeMemberList(group.member_details) +
      button +
      '<p class="detail-note">After you join, the group shows up in My Groups and Schedule</p>' +
    "</div>";

  let joinButton = document.getElementById("join-button");
  if (joinButton != null) {
    joinButton.addEventListener("click", function () {
      joinGroup(group.id);
    });
  }
}

function getShownGroups() {
  let searchText = document.getElementById("search-input").value.toLowerCase().trim();
  let shown = [];

  for (let i = 0; i < allGroups.length; i++) {
    let group = allGroups[i];

    if (currentFilter == "Major" && group.same_major == false) {
      continue;
    }
    if (currentFilter == "Availability" && group.shared_times.length == 0) {
      continue;
    }
    if (currentFilter == "Class" && group.in_my_classes == false) {
      continue;
    }

    if (searchText != "") {
      let allText = (group.name + " " + group.course + " " + group.subject + " " + group.description + " " + group.location).toLowerCase();
      if (allText.includes(searchText) == false) {
        continue;
      }
    }

    shown.push(group);
  }

  return shown;
}

function showGroups() {
  let list = document.getElementById("group-list");
  let shown = getShownGroups();

  if (shown.length == 0) {
    list.innerHTML = '<p class="empty-text">No groups found. Try a different search or filter.</p>';
    showDetail(null);
    return;
  }

  let found = false;
  for (let i = 0; i < shown.length; i++) {
    if (shown[i].id == selectedGroupId) {
      found = true;
    }
  }
  if (found == false) {
    selectedGroupId = shown[0].id;
  }

  let html = "";
  for (let i = 0; i < shown.length; i++) {
    html = html + makeGroupCard(shown[i]);
  }
  list.innerHTML = html;

  let cards = document.querySelectorAll(".group-card");
  for (let i = 0; i < cards.length; i++) {
    cards[i].addEventListener("click", function () {
      selectedGroupId = Number(cards[i].getAttribute("data-id"));
      showGroups();
    });
  }

  for (let i = 0; i < shown.length; i++) {
    if (shown[i].id == selectedGroupId) {
      showDetail(shown[i]);
    }
  }
}

async function loadGroups() {
  try {
    let response = await fetch(API + "/api/groups/recommended");
    allGroups = await response.json();
  } catch (error) {
    showServerError(document.getElementById("group-list"));
    return;
  }

  showGroups();
}

async function joinGroup(groupId) {
  try {
    let response = await fetch(API + "/api/groups/" + groupId + "/join", { method: "POST" });
    let result = await response.json();
    alert(result.message);
  } catch (error) {
    alert("Could not connect to the Python server.");
    return;
  }

  selectedGroupId = null;
  function setActiveNav() {
  let homeLink = document.getElementById("nav-home");
  let findLink = document.getElementById("nav-find");

  if (window.location.hash == "#find") {
    homeLink.classList.remove("is-active");
    findLink.classList.add("is-active");
    document.getElementById("find").scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("search-input").focus();
  } else {
    findLink.classList.remove("is-active");
    homeLink.classList.add("is-active");
  }
}

window.addEventListener("hashchange", setActiveNav);

document.getElementById("nav-home").addEventListener("click", function (event) {
  if (window.location.hash == "#find") {
    event.preventDefault();
    history.pushState(null, "", "index.html");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveNav();
  }
});

setActiveNav();
loadGroups();
}

document.getElementById("search-input").addEventListener("input", function () {
  showGroups();
});

let filterButtons = document.querySelectorAll(".filter");
for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener("click", function () {
    for (let j = 0; j < filterButtons.length; j++) {
      filterButtons[j].classList.remove("is-active");
    }
    filterButtons[i].classList.add("is-active");
    currentFilter = filterButtons[i].textContent.trim();
    showGroups();
  });
}

function setActiveNav() {
  let homeLink = document.getElementById("nav-home");
  let findLink = document.getElementById("nav-find");

  if (window.location.hash == "#find") {
    homeLink.classList.remove("is-active");
    findLink.classList.add("is-active");
    document.getElementById("find").scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("search-input").focus();
  } else {
    findLink.classList.remove("is-active");
    homeLink.classList.add("is-active");
  }
}

window.addEventListener("hashchange", setActiveNav);

document.getElementById("nav-home").addEventListener("click", function (event) {
  if (window.location.hash == "#find") {
    event.preventDefault();
    history.pushState(null, "", "index.html");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveNav();
  }
});

setActiveNav();
loadGroups();
