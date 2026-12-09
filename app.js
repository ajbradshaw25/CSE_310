const API_URL = "http://127.0.0.1:8000";

async function loadRecommendedGroups() {
    const accessToken = localStorage.getItem("access_token");
    
    if (!accessToken)
    {
        window.location.href = "login.html";
        return;
    }

    const groupList = document.getElementById("group-list");

    try {
        const response = await fetch(
        `${API_URL}/api/groups/recommended?class_name=CSE%20310`,
        {
            headers:
            {
                "Authorization": `Bearer ${accessToken}`
            }
        }
    );

    if (!response.ok) {
      throw new Error("Could not load groups");
    }

    const groups = await response.json();

    if (groups.length === 0) {
      groupList.innerHTML = "<p>No matching groups found yet.</p>";
      return;
    }

    groupList.innerHTML = groups.map(group => `
      <div class="group-card">
        <div class="card-icon theme-purple">
          <div class="card-icon-shape"></div>
        </div>

        <div class="card-body">
          <div class="card-tags">
            <span class="card-subject">${group.major}</span>
            <span class="card-code">${group.course}</span>
          </div>

          <h3 class="card-title">${group.course} Study Group</h3>

          <p class="card-desc">
            Students matched by course and availability.
          </p>

          <div class="card-meta">
            <span>Shared availability: ${group.shared_availability.join(", ")}</span>
          </div>
        </div>

        <div class="card-side">
          <div class="match-label">Match</div>
          <div class="match-value">${group.match_score}%</div>
          <div class="member-count">
            ${group.members.length} members
          </div>
        </div>
      </div>
    `).join("");

  } catch (error) {
    console.error(error);
    groupList.innerHTML = "<p>Could not load recommended groups.</p>";
  }
}

loadRecommendedGroups();