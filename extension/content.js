// Polyglot Lens — Auto Page + Image Mode (v3.1)
// Reads entire page text + all valid images automatically

(async function autoAnalyze() {
  const server = await getServerURL();
  const text = extractAllPageText();
  const images = await getAllImagesBase64();

  if (!text && images.length === 0) return;

  injectPanel("🔍 Scanning page with Gemini 2.5 Flash… Please wait.");

  const payload = {
    text: text.slice(0, 12000),
    images,
    target_language: "English",
    max_words: 200
  };

  try {
    const res = await fetch(`${server}/analyze_page`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    injectPanel(formatOutput(data.result || "No response from Gemini."));
  } catch (err) {
    injectPanel("⚠️ Error: " + err.message);
  }
})();

// ----------------- Helpers -----------------
async function getServerURL() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["server_url"], (d) => {
      resolve(d.server_url || "http://localhost:8000");
    });
  });
}

function extractAllPageText() {
  const elements = document.querySelectorAll("p, h1, h2, h3, li, span, article, div");
  let text = "";
  elements.forEach((el) => {
    const t = el.innerText?.trim();
    if (t && t.length > 40) text += t + "\n";
  });
  return text;
}

// 🖼️ Get up to 5 valid, decodable images as base64
async function getAllImagesBase64() {
  const imgs = Array.from(document.querySelectorAll("img"));
  const results = [];
  for (let i = 0; i < imgs.length; i++) {
    const src = imgs[i].src;
    try {
      if (!src || src.startsWith("data:") || src.endsWith(".svg")) continue;
      const response = await fetch(src, { mode: "cors" });
      const blob = await response.blob();

      if (blob.size < 2048) continue;

      // Convert if not PNG/JPEG
      let base64;
      if (!blob.type.startsWith("image/png") && !blob.type.startsWith("image/jpeg")) {
        base64 = await convertImageToPng(blob);
      } else {
        base64 = await blobToBase64(blob);
      }
      if (base64) results.push(base64);
      if (results.length >= 5) break;
    } catch (err) {
      console.warn("⚠️ Skipped image:", src, err);
    }
  }
  return results;
}

function blobToBase64(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result?.split(",")[1];
      resolve(base64 || null);
    };
    reader.readAsDataURL(blob);
  });
}

async function convertImageToPng(blob) {
  try {
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0);
    const dataUrl = canvas.toDataURL("image/png", 0.85);
    return dataUrl.split(",")[1];
  } catch {
    return null;
  }
}

// -------------- UI Panel ----------------
function injectPanel(html) {
  let panel = document.getElementById("polyglot-lens-panel");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "polyglot-lens-panel";
    Object.assign(panel.style, {
      position: "fixed",
      right: "20px",
      bottom: "20px",
      width: "420px",
      maxHeight: "70vh",
      overflow: "auto",
      background: "white",
      border: "1px solid #ccc",
      borderRadius: "12px",
      boxShadow: "0 4px 20px rgba(0,0,0,.2)",
      padding: "14px",
      fontFamily: "Inter, system-ui, sans-serif",
      fontSize: "14px",
      zIndex: 999999
    });
    const close = document.createElement("button");
    close.textContent = "✕";
    Object.assign(close.style, {
      float: "right",
      border: "none",
      background: "transparent",
      cursor: "pointer"
    });
    close.onclick = () => panel.remove();
    panel.appendChild(close);
    const body = document.createElement("div");
    body.id = "pl-body";
    panel.appendChild(body);
    document.body.appendChild(panel);
  }
  document.getElementById("pl-body").innerHTML = html;
}

function formatOutput(txt) {
  return txt
    .replace(/\n/g, "<br>")
    .replace(/\[([^\]]+)\]/g, "<b>$1</b>");
}
