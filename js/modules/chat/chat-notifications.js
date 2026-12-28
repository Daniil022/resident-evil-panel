// js/modules/chat/chat-notifications.js
import { playSound } from "../../core/sounds.js";

let originalTitle = "LIVE RUSSIA // Панель семьи RESIDENT EVIL";
let titleInterval = null;

function getLastReadAt(chatId) {
  const key = "chat_last_read_" + chatId;
  const raw = localStorage.getItem(key);
  return raw ? parseInt(raw) : 0;
}

function setLastReadAt(chatId, timestamp) {
  const key = "chat_last_read_" + chatId;
  localStorage.setItem(key, timestamp.toString());
}

export function updateUnreadBadge(chatId, allMessages) {
  const badge = document.getElementById("chatBadge");
  const panel = document.getElementById("chat");
  if (!badge) return;

  const isOpen = panel && panel.classList.contains("active");
  if (isOpen) {
    badge.style.display = "none";
    return;
  }

  const lastRead = getLastReadAt(chatId);
  let unreadCount = 0;

  if (lastRead === 0) {
    unreadCount = allMessages.length;
  } else {
    allMessages.forEach(m => {
      const time = m.createdAt && m.createdAt.toDate
        ? m.createdAt.toDate().getTime()
        : (typeof m.createdAt === "number" ? m.createdAt : 0);
      if (time > lastRead) unreadCount++;
    });
  }

  if (unreadCount > 0) {
    badge.textContent = unreadCount > 99 ? "99+" : unreadCount;
    badge.style.display = "inline-block";
  } else {
    badge.style.display = "none";
  }
}

export function markChatAsRead(chatId) {
  setLastReadAt(chatId, Date.now());
  const badge = document.getElementById("chatBadge");
  if (badge) badge.style.display = "none";
}

export function playNotificationSound() {
  playSound("chat");
}

function startTitleBlink() {
  if (titleInterval) return;
  let on = false;
  titleInterval = setInterval(() => {
    document.title = on ? originalTitle : "🔴 Новое сообщение!";
    on = !on;
  }, 1000);
}

function stopTitleBlink() {
  if (titleInterval) {
    clearInterval(titleInterval);
    titleInterval = null;
  }
  document.title = originalTitle;
}

export function hasUnread() {
  const badge = document.getElementById("chatBadge");
  return !!badge && badge.style.display !== "none" && badge.textContent !== "0";
}

export function notifyNewMessage(msg, isOwnMessage, chatId) {
  if (isOwnMessage) return;
  const panel = document.getElementById("chat");
  const isOpen = panel && panel.classList.contains("active");
  if (isOpen) {
    markChatAsRead(chatId);
    return;
  }
  playNotificationSound();
  if (!hasUnread()) startTitleBlink();
}

export function resetUnread(tab) {
  if (tab === "chat") {
    markChatAsRead("residents");
  }
  if (!hasUnread()) {
    stopTitleBlink();
  }
}

export function initChatNotifications() {
  window.addEventListener("tabChange", (e) => {
    if (e.detail.tab === "chat") {
      resetUnread(e.detail.tab);
    }
  });
}
