// Плавное появление первого экрана после загрузки
window.addEventListener("load", () => {
  requestAnimationFrame(() => document.body.classList.add("is-ready"));
});

// Живое демо Telegram-бота
const chatLog = document.getElementById("chat-log");
const chatKeys = document.getElementById("chat-keys");

const times = [
  { label: "чт, 14:00", slot: "четверг, 14:00" },
  { label: "чт, 16:30", slot: "четверг, 16:30" },
  { label: "чт, 19:00", slot: "четверг, 19:00" },
];

const steps = {
  start: {
    bot: ["Привет! Это запись в барбершоп «Нож». К кому хотите?"],
    keys: [
      { label: "Кирилл", next: "kirill", user: "Кирилл" },
      { label: "Аня", next: "anya", user: "Аня" },
    ],
  },
  kirill: {
    bot: ["Кирилл свободен в четверг. Когда удобно?"],
    keys: times.map((t) => ({
      label: t.label,
      next: "done",
      user: `Кирилл, ${t.slot}`,
      doneText: `Записал: Кирилл, ${t.slot}. Напомню за два часа до визита.`,
    })),
  },
  anya: {
    bot: ["Аня свободна в четверг. Когда удобно?"],
    keys: times.map((t) => ({
      label: t.label,
      next: "done",
      user: `Аня, ${t.slot}`,
      doneText: `Записал: Аня, ${t.slot}. Напомню за два часа до визита.`,
    })),
  },
};

function addMessage(text, who) {
  const bubble = document.createElement("div");
  bubble.className = `msg msg-${who}`;
  bubble.textContent = text;
  chatLog.appendChild(bubble);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function showTyping() {
  const typing = document.createElement("div");
  typing.className = "typing";
  typing.setAttribute("aria-hidden", "true");
  typing.innerHTML = "<i></i><i></i><i></i>";
  chatLog.appendChild(typing);
  chatLog.scrollTop = chatLog.scrollHeight;
  return typing;
}

function renderKeys(keys) {
  chatKeys.innerHTML = "";
  for (const key of keys) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chat-key";
    button.textContent = key.label;
    button.addEventListener("click", () => onKeyClick(key));
    chatKeys.appendChild(button);
  }
}

function setKeysDisabled(disabled) {
  for (const button of chatKeys.querySelectorAll("button")) {
    button.disabled = disabled;
  }
}

function botReply(messages, keys, doneText) {
  let delay = 450;
  for (const text of messages) {
    window.setTimeout(() => {
      const typing = showTyping();
      window.setTimeout(() => {
        typing.remove();
        addMessage(text, "bot");
      }, 380);
    }, delay);
    delay += 340;
  }
  if (doneText) {
    window.setTimeout(() => {
      const typing = showTyping();
      window.setTimeout(() => {
        typing.remove();
        addMessage(doneText, "bot");
        renderKeys([{ label: "Записаться ещё раз", next: "start", reset: true }]);
      }, 380);
    }, delay + 80);
  } else {
    window.setTimeout(() => renderKeys(keys), delay + 180);
  }
}

function onKeyClick(key) {
  setKeysDisabled(true);

  if (key.reset) {
    chatLog.innerHTML = "";
    chatKeys.innerHTML = "";
    botReply(steps.start.bot, steps.start.keys);
    return;
  }

  addMessage(key.user, "user");
  chatKeys.innerHTML = "";

  if (key.next === "done") {
    botReply([], null, key.doneText);
  } else {
    const next = steps[key.next];
    botReply(next.bot, next.keys);
  }
}

botReply(steps.start.bot, steps.start.keys);
