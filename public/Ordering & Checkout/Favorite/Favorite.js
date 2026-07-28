function goBack() {
  window.location.href = "../../Main-Page/MainPage.html";
}

const container = document.getElementById("favoritesContainer");

document.addEventListener("DOMContentLoaded", loadFavorites);

async function loadFavorites() {
  if (!isLoggedIn()) {
    container.innerHTML = `<p class="empty">Log in to see and save your favorite stalls.</p>`;
    return;
  }

  try {
    const favorites = await getFavorites();

    if (favorites.length === 0) {
      container.innerHTML = `<p class="empty">You haven't saved any favorite stalls yet.</p>`;
      return;
    }

    container.innerHTML = "";
    favorites.forEach(fav => {
      const card = document.createElement("div");
      card.className = "favorite-card";
      card.innerHTML = `
        <h3>${fav.StallName}</h3>
        <p><strong>Location:</strong> ${fav.Location || 'N/A'}</p>
        <p class="saved-date">Saved ${new Date(fav.CreatedAt).toLocaleDateString()}</p>
        <button class="remove-favorite-btn" data-stall-id="${fav.StallID}">Remove</button>
      `;
      container.appendChild(card);
    });
  } catch (err) {
    console.error("Error loading favorites:", err);
    container.innerHTML = `<p class="empty">Couldn't load your favorites. Please try again later.</p>`;
  }
}

// Event delegation, since cards are created dynamically each load.
container.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("remove-favorite-btn")) return;

  const stallId = Number(e.target.dataset.stallId);
  try {
    await removeFavorite(stallId);
    loadFavorites();
  } catch (err) {
    console.error("Error removing favorite:", err);
    alert(err.message || "Couldn't remove this favorite. Please try again.");
  }
});