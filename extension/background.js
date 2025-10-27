// background.js — Polyglot Lens Auto Mode
const DEFAULT_SERVER = "http://localhost:8000";

async function getServerURL() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["server_url"], (data) => {
      resolve(data.server_url || DEFAULT_SERVER);
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  console.log("✅ Polyglot Lens Auto Mode installed and ready.");
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete") {
    console.log("🌐 Page loaded:", tab.url);
  }
});
