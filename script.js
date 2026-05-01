window.onload = () => {
  const content = document.getElementById("content");
  const searchInput = document.getElementById("search");
  const sortSelect = document.getElementById("sort");
  const themeToggleBtn = document.getElementById("themeToggle");
  const clockElement = document.getElementById("clock");
  const myScheduleBtn = document.getElementById("myScheduleBtn");
  const myScheduleModal = document.getElementById("myScheduleModal");
  const closeModal = document.querySelector(".close");
  const myScheduleContent = document.getElementById("myScheduleContent");

  let allPrograms = [];

  // Initialize data (In reality, this would come from a file or API)
  data.topics.forEach(topic => {
    topic.programs.forEach(program => {
      allPrograms.push({
        ...program,
        topicName: topic?.name || "",
        schoolName: program?.school?.name || "",
        rating: program.rating || 0,
        favorites: program.favorites || false,
      });
    });
  });

  // Display current time (clock)
  function updateClock() {
    const now = new Date();
    clockElement.innerText = now.toLocaleTimeString();
  }
  setInterval(updateClock, 1000);
  updateClock();  // Initial call to show clock immediately

  // Render programs with countdown
  function render(programs) {
    content.innerHTML = "";
    programs.forEach(p => {
      const card = document.createElement("div");
      card.className = "card";

      const image = p.location?.cover_image || "https://via.placeholder.com/300x200?text=No+Image";

      const sessionStart = new Date(p.start_time);
      const countdown = sessionStart - new Date();
      const timeLeft = countdown > 0 ? `${Math.floor(countdown / 1000 / 60)} mins left` : "Started";

      card.innerHTML = `
        <img src="${image}" alt="location" />
        <h3>${p.title || "Untitled"}</h3>
        <p><strong>School:</strong> ${p.schoolName}</p>
        <p><strong>Room:</strong> ${p.room || "N/A"}</p>
        <p><strong>Time:</strong> ${new Date(p.start_time).toLocaleTimeString()} - ${new Date(p.end_time).toLocaleTimeString()}</p>
        <p>${timeLeft}</p>
        <div class="sessionTags">
          ${p.topicName ? `<span>${p.topicName}</span>` : ""}
        </div>
        <p class="description">${p.description_short || "No short description available."}</p>
        <button class="toggleDesc">Toggle Description</button>
        <button class="favBtn">Favorite</button>
        <button class="addToScheduleBtn">Add to Schedule</button>
        <button class="ratingBtn">Rate this session</button>
      `;

      // Toggle description
      card.querySelector(".toggleDesc").addEventListener("click", () => {
        const description = card.querySelector(".description");
        description.style.display = description.style.display === "none" ? "block" : "none";
      });

      // Add to favorites
      card.querySelector(".favBtn").addEventListener("click", () => {
        p.favorites = !p.favorites;
        card.querySelector(".favBtn").style.backgroundColor = p.favorites ? "#FFC700" : "#FFD700";
      });

      // Add to schedule
      card.querySelector(".addToScheduleBtn").addEventListener("click", () => {
        const scheduleItem = document.createElement("div");
        scheduleItem.innerHTML = `
          <h3>${p.title}</h3>
          <p>${new Date(p.start_time).toLocaleTimeString()} - ${new Date(p.end_time).toLocaleTimeString()}</p>
        `;
        myScheduleContent.appendChild(scheduleItem);
        myScheduleModal.style.display = "flex";
      });

      // Rate session
      card.querySelector(".ratingBtn").addEventListener("click", () => {
        const rating = prompt("Rate this session (1-5):");
        if (rating >= 1 && rating <= 5) {
          p.rating = rating;
          alert(`Thanks for rating! You rated this session: ${rating}`);
        } else {
          alert("Invalid rating. Please rate between 1 and 5.");
        }
      });

      content.appendChild(card);
    });
  }

  // Sort and filter logic
  function filterAndSort() {
    const term = searchInput.value.toLowerCase();
    const sortBy = sortSelect.value;

    let filtered = allPrograms.filter(p =>
      (p.title || "").toLowerCase().includes(term) ||
      (p.schoolName || "").toLowerCase().includes(term) ||
      (p.topicName || "").toLowerCase().includes(term)
    );

    if (sortBy === "start_time") {
      filtered.sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
    } else if (sortBy === "duration") {
      filtered.sort((a, b) => new Date(a.end_time) - new Date(a.start_time) - (new Date(b.end_time) - new Date(b.start_time)));
    }

    render(filtered);
  }

  // Theme toggle (dark/light mode)
  themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
  });

  // Modal close
  closeModal.addEventListener("click", () => {
    myScheduleModal.style.display = "none";
  });

  // Event listeners for search and sort
  searchInput.addEventListener("input", filterAndSort);
  sortSelect.addEventListener("change", filterAndSort);

  // Initial render
  render(allPrograms);
};
