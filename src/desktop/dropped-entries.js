// What is dropped from other programs: files, folders and links as { name, path, kind }
export function externalDragTypes(event) {
  const transfer = event.dataTransfer;
  if (!transfer) return false;
  const types = Array.from(transfer.types || []);
  return types.includes("Files") || types.includes("text/uri-list");
}

export function collectDroppedEntries(transfer) {
  const entries = [];
  const seen = new Set();
  const add = (name, path, kind) => {
    const cleanName = String(name || path || "").trim();
    const cleanPath = String(path || cleanName).trim();
    if (!cleanName) return;
    const key = `${kind}:${cleanName}`;
    if (seen.has(key)) return;
    seen.add(key);
    entries.push({ name: cleanName, path: cleanPath, kind });
  };

  try {
    const uriList = transfer.getData("text/uri-list");
    for (const line of uriList.split(/\r?\n/)) {
      const uri = line.trim();
      if (!uri || uri.startsWith("#")) continue;
      try {
        const url = new URL(uri);
        if (url.protocol === "file:") {
          const path = decodeURIComponent(url.pathname);
          const name = decodeURIComponent(path.replace(/\/+$/g, "").split("/").pop() || path);
          add(name, path, path.endsWith("/") ? "directory" : "file");
        } else if (url.protocol === "http:" || url.protocol === "https:") {
          add(`${url.hostname}${url.pathname}`, uri, "link");
        }
      } catch {
        if (uri.startsWith("/") || uri.startsWith("~/")) {
          const name = uri.replace(/\/+$/g, "").split("/").pop() || uri;
          add(name, uri, uri.endsWith("/") ? "directory" : "file");
        }
      }
    }
  } catch {
    // Some browsers restrict getData outside drop handling.
  }

  const items = transfer.items ? Array.from(transfer.items) : [];
  for (const item of items) {
    if (item.kind !== "file") continue;
    try {
      const entry = typeof item.webkitGetAsEntry === "function" ? item.webkitGetAsEntry() : null;
      if (entry) {
        const path = entry.fullPath && entry.fullPath !== `/${entry.name}` ? entry.fullPath : entry.name;
        add(entry.name, path, entry.isDirectory ? "directory" : "file");
        continue;
      }
    } catch {
      // Fall back to the File metadata below.
    }
    const file = typeof item.getAsFile === "function" ? item.getAsFile() : null;
    if (file) add(file.name, file.name, "file");
  }

  const files = transfer.files ? Array.from(transfer.files) : [];
  for (const file of files) {
    add(file.name, file.name, "file");
  }

  if (entries.length === 0) {
    try {
      const text = transfer.getData("text/plain");
      for (const line of text.split(/\r?\n/)) {
        const path = line.trim();
        if (!path) continue;
        if (path.startsWith("/") || path.startsWith("~/") || path.includes("\\")) {
          const name = path.replace(/[\\/]+$/g, "").split(/[\\/]/).pop() || path;
          add(name, path, /[\\/]$/.test(path) ? "directory" : "file");
        }
      }
    } catch {
      // Ignore unavailable plain-text payloads.
    }
  }

  return entries;
}
