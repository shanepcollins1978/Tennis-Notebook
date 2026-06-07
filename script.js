const STORAGE_KEY = "shanesTennisNotebookV1";

const sections = [
  {
    id: "general",
    title: "General",
    description: "Big-picture reminders, match notes, lessons learned, and practice goals."
  },
  {
    id: "twoHandBackhand",
    title: "Two-Hand Backhand",
    description: "Grip, shoulder turn, contact point, spacing, and swing-path notes."
  },
  {
    id: "slice",
    title: "Slice",
    description: "Backhand slice, approach slice, low-ball control, and defensive resets."
  },
  {
    id: "serve",
    title: "Serve",
    description: "Toss, rhythm, stance, contact, targets, and pressure routines."
  },
  {
    id: "forehand",
    title: "Forehand",
    description: "Unit turn, spacing, topspin, drive, recovery, and shot selection."
  },
  {
    id: "footwork",
    title: "Footwork",
    description: "Split step, shuffle, drop step, recovery, and moving through the ball."
  },
  {
    id: "readyPosition",
    title: "Ready Position",
    description: "Balanced base, paddle/racquet prep, posture, and reaction cues."
  }
];

const defaultState = sections.reduce((state, section) => {
  state[section.id] = { notes: "", videos: [] };
  return state;
}, {});

let notebook = loadNotebook();

const sectionsContainer = document.getElementById("sectionsContainer");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");

document.addEventListener("DOMContentLoaded", () => {
  renderSections();
  searchInput.addEventListener("input", handleSearch);
  clearSearch.addEventListener("click", () => {
    searchInput.value = "";
    handleSearch();
  });
});

function loadNotebook() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(defaultState);

  try {
    return { ...structuredClone(defaultState), ...JSON.parse(saved) };
  } catch (error) {
    console.warn("Could not load saved tennis notebook:", error);
    return structuredClone(defaultState);
  }
}

function saveNotebook() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notebook));
}

function renderSections() {
  sectionsContainer.innerHTML = "";

  sections.forEach((section) => {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.sectionId = section.id;
    card.dataset.searchText = `${section.title} ${section.description} ${notebook[section.id]?.notes || ""}`.toLowerCase();

    card.innerHTML = `
      <div class="card-header">
        <h2>${section.title}</h2>
        <p>${section.description}</p>
      </div>
      <div class="card-body">
        <div class="note-row">
          <h3>Notes</h3>
          <span class="saved-status" id="status-${section.id}">Saved locally</span>
        </div>
        <textarea id="notes-${section.id}" placeholder="Add notes, cues, reminders, drills, or lesson takeaways..."></textarea>

        <div class="video-area">
          <h3>Practice Videos</h3>
          <p class="empty-video">Upload videos from your phone. Videos are saved in this browser on this device.</p>
          <div class="video-actions">
            <label class="upload-label" for="video-${section.id}">Upload video</label>
            <input class="video-input" id="video-${section.id}" type="file" accept="video/*" multiple />
            <button class="secondary" type="button" id="clearVideos-${section.id}">Clear videos</button>
          </div>
          <div class="video-list" id="videoList-${section.id}"></div>
        </div>
      </div>
    `;

    sectionsContainer.appendChild(card);

    const notes = document.getElementById(`notes-${section.id}`);
    notes.value = notebook[section.id]?.notes || "";
    notes.addEventListener("input", () => updateNotes(section.id, notes.value));

    const videoInput = document.getElementById(`video-${section.id}`);
    videoInput.addEventListener("change", (event) => addVideos(section.id, event.target.files, event.target));

    const clearVideos = document.getElementById(`clearVideos-${section.id}`);
    clearVideos.addEventListener("click", () => removeAllVideos(section.id));

    renderVideos(section.id);
  });
}

function updateNotes(sectionId, value) {
  notebook[sectionId].notes = value;
  saveNotebook();

  const status = document.getElementById(`status-${sectionId}`);
  status.textContent = "Saved";
  setTimeout(() => {
    status.textContent = "Saved locally";
  }, 900);

  const card = document.querySelector(`[data-section-id="${sectionId}"]`);
  const section = sections.find((item) => item.id === sectionId);
  card.dataset.searchText = `${section.title} ${section.description} ${value}`.toLowerCase();
}

function addVideos(sectionId, files, input) {
  const selectedFiles = Array.from(files || []);
  if (!selectedFiles.length) return;

  selectedFiles.forEach((file) => {
    const reader = new FileReader();

    reader.onload = () => {
      notebook[sectionId].videos.push({
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl: reader.result
      });

      saveNotebook();
      renderVideos(sectionId);
    };

    reader.readAsDataURL(file);
  });

  input.value = "";
}

function renderVideos(sectionId) {
  const list = document.getElementById(`videoList-${sectionId}`);
  const videos = notebook[sectionId]?.videos || [];
  list.innerHTML = "";

  videos.forEach((video) => {
    const item = document.createElement("div");
    item.className = "video-card";
    item.innerHTML = `
      <video controls src="${video.dataUrl}"></video>
      <div class="video-meta">
        <span>${video.name}</span>
        <button class="secondary" type="button" data-video-id="${video.id}">Remove</button>
      </div>
    `;

    item.querySelector("button").addEventListener("click", () => removeVideo(sectionId, video.id));
    list.appendChild(item);
  });
}

function removeVideo(sectionId, videoId) {
  notebook[sectionId].videos = notebook[sectionId].videos.filter((video) => video.id !== videoId);
  saveNotebook();
  renderVideos(sectionId);
}

function removeAllVideos(sectionId) {
  notebook[sectionId].videos = [];
  saveNotebook();
  renderVideos(sectionId);
}

function handleSearch() {
  const query = searchInput.value.trim().toLowerCase();
  const cards = document.querySelectorAll(".card");

  cards.forEach((card) => {
    const isMatch = !query || card.dataset.searchText.includes(query);
    card.classList.toggle("hidden", !isMatch);
  });
}
