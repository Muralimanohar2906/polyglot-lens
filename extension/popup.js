
const serverInput = document.getElementById("server");
const langInput = document.getElementById("lang");
const textInput = document.getElementById("text");
const out = document.getElementById("output");

function getServer() {
  return serverInput.value || "http://localhost:8000";
}

function saveOptions() {
  chrome.storage.sync.set({ server_url: serverInput.value, target_language: langInput.value });
}

function loadOptions() {
  chrome.storage.sync.get(["server_url","target_language"], (data)=>{
    serverInput.value = data.server_url || "http://localhost:8000";
    langInput.value = data.target_language || "English";
  });
}
loadOptions();

async function call(server, path, payload) {
  const res = await fetch(server + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("API " + res.status);
  return res.json();
}

document.getElementById("btn-translate").onclick = async () => {
  saveOptions();
  out.textContent = "Translating…";
  try {
    const data = await call(getServer(), "/translate", { text: textInput.value, target_language: langInput.value });
    out.textContent = data.result;
  } catch(e){ out.textContent = e.message; }
}
document.getElementById("btn-summarize").onclick = async () => {
  saveOptions();
  out.textContent = "Summarizing…";
  try {
    const data = await call(getServer(), "/summarize", { text: textInput.value, max_words: 160 });
    out.textContent = data.result;
  } catch(e){ out.textContent = e.message; }
}
document.getElementById("btn-both").onclick = async () => {
  saveOptions();
  out.textContent = "Processing…";
  try {
    const data = await call(getServer(), "/translate_summarize", { text: textInput.value, target_language: langInput.value, max_words: 160 });
    out.textContent = data.result;
  } catch(e){ out.textContent = e.message; }
}
