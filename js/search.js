let searchInput = document.getElementById("search-input");

searchInput.addEventListener("input", function () {
  let searchText = searchInput.value.toLowerCase().trim();
  let cards = document.querySelectorAll("#group-list .group-card");

  for (let i = 0; i < cards.length; i++) {
    let cardText = cards[i].textContent.toLowerCase();
    if (searchText == "" || cardText.includes(searchText)) {
      cards[i].style.display = "";
    } else {
      cards[i].style.display = "none";
    }
  }
});
