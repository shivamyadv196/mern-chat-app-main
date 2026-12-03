
export function formatMessageTime(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatConversationTime(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const now = new Date();
  const isToday = parsedDate.toDateString() === now.toDateString();

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const isYesterday =
    parsedDate.toDateString() === yesterday.toDateString();

  if (isToday) return formatMessageTime(parsedDate);
  if (isYesterday) return "Yesterday";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

export function formatLastSeen(date) {
  if (!date) return "Offline";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Offline";

  return `Last seen ${formatConversationTime(parsedDate)}`;
}

export function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function formatFileSize(bytes = 0) {
  if (!Number.isFinite(Number(bytes)) || Number(bytes) <= 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];
  const size = Number(bytes);
  const index = Math.min(
    Math.floor(Math.log(size) / Math.log(1024)),
    units.length - 1
  );

  return `${(size / Math.pow(1024, index)).toFixed(
    index === 0 ? 0 : 1
  )} ${units[index]}`;
}

export function truncateText(text = "", maxLength = 45) {
  if (typeof text !== "string") return "";

  if (text.length <= maxLength) return text;

  return `${text.slice(0, maxLength).trim()}...`;
}
