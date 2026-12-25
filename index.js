const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "chennamsetty_virtual_museums_v3";
let photos = [];
let currentTheme = "midnight";

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}
function getMuseums() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}
function updatePreview() {
  $("previewTitle").textContent = $("museumName").value.trim() || "Untitled Museum";
  $("previewWelcome").textContent = $("welcomeText").value.trim() || "Welcome to my museum.";
  document.documentElement.dataset.theme = $("themeSelect").value;
}
$("museumName").addEventListener("input", updatePreview);
$("welcomeText").addEventListener("input", updatePreview);
$("themeSelect").addEventListener("change", updatePreview);

$("photoInput").addEventListener("change", (event) => {
  const files = [...event.target.files].filter(file => file.type.startsWith("image/"));
  if (photos.length + files.length > 8) {
    toast("Maximum 8 photos in this starter version.");
    event.target.value = "";
    return;
  }
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = () => {
      photos.push({ name: file.name, data: reader.result });
      renderPhotos();
    };
    reader.readAsDataURL(file);
  });
  event.target.value = "";
});
function renderPhotos() {
  const grid = $("photoGrid");
  grid.innerHTML = "";
  if (!photos.length) {
    grid.innerHTML = '<div class="empty-photo"><span>＋</span><b>Your memories appear here</b><small>Upload photos from the project setup panel.</small></div>';
    return;
  }
  photos.forEach(photo => {
    const img = document.createElement("img");
    img.src = photo.data;
    img.alt = photo.name;
    img.title = photo.name;
    grid.appendChild(img);
  });
}
function museumData() {
  return {
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    name: $("museumName").value.trim() || "Untitled Museum",
    welcome: $("welcomeText").value.trim(),
    theme: $("themeSelect").value,
    photos,
    updatedAt: new Date().toISOString()
  };
}
$("saveMuseum").addEventListener("click", () => {
  const data = museumData();
  try {
    const all = getMuseums();
    const existing = all.findIndex(item => item.name === data.name);
    if (existing >= 0) { data.id = all[existing].id; all[existing] = data; }
    else all.unshift(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    toast("Museum saved on this device!");
  } catch (error) {
    toast("Storage is full. Try fewer or smaller photos.");
  }
});
$("resetMuseum").addEventListener("click", () => {
  if (!confirm("Reset the current editor? Unsaved changes will be lost.")) return;
  $("museumName").value = "My Memory Museum";
  $("welcomeText").value = "Welcome to my world. Every room holds a memory.";
  $("themeSelect").value = "midnight";
  photos = [];
  renderPhotos(); updatePreview();
  toast("Editor reset.");
});
$("enterStudio").addEventListener("click", () => $("studio").scrollIntoView({behavior:"smooth"}));
$("exploreDemo").addEventListener("click", () => $("studio").scrollIntoView({behavior:"smooth"}));

document.querySelectorAll(".view-tabs button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".view-tabs button").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    const is3d = button.dataset.view === "3d";
    $("galleryView").classList.toggle("hidden", is3d);
    $("worldView").classList.toggle("hidden", !is3d);
  });
});

function renderSavedList() {
  const list = $("savedList");
  const all = getMuseums();
  list.innerHTML = "";
  if (!all.length) {
    list.innerHTML = '<p class="muted">No saved museums yet. Create one in the studio.</p>';
    return;
  }
  all.forEach(item => {
    const row = document.createElement("div");
    row.className = "saved-item";
    const info = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = item.name;
    const date = document.createElement("small");
    date.textContent = "Saved " + new Date(item.updatedAt).toLocaleString();
    info.append(title, date);
    const load = document.createElement("button");
    load.textContent = "LOAD";
    load.addEventListener("click", () => {
      $("museumName").value = item.name;
      $("welcomeText").value = item.welcome || "";
      $("themeSelect").value = item.theme || "midnight";
      photos = item.photos || [];
      renderPhotos(); updatePreview();
      $("libraryDialog").close();
      $("studio").scrollIntoView({behavior:"smooth"});
      toast("Museum loaded.");
    });
    row.append(info, load);
    list.appendChild(row);
  });
}
$("openLibrary").addEventListener("click", () => {
  renderSavedList();
  $("libraryDialog").showModal();
});
$("closeLibrary").addEventListener("click", () => $("libraryDialog").close());

function createQr() {
  const url = $("shareUrl").value.trim() || location.href;
  $("shareUrl").value = url;
  $("qrcode").innerHTML = "";
  if (typeof QRCode === "undefined") {
    $("qrcode").textContent = "QR library unavailable";
    toast("QR generator needs an internet connection.");
    return;
  }
  new QRCode($("qrcode"), {text:url, width:150, height:150, colorDark:"#10162a", colorLight:"#ffffff", correctLevel:QRCode.CorrectLevel.H});
  toast("QR code generated.");
}
$("makeQr").addEventListener("click", createQr);
$("copyLink").addEventListener("click", async () => {
  const url = $("shareUrl").value.trim() || location.href;
  try {
    await navigator.clipboard.writeText(url);
    toast("Link copied.");
  } catch {
    $("shareUrl").value = url;
    $("shareUrl").select();
    toast("Select and copy the link.");
  }
});
$("shareUrl").value = location.href;
updatePreview();
renderPhotos();
