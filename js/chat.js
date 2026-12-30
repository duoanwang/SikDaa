"use strict";

function chatModes(mode) {
  return `<div class="practice-modes" role="group" aria-label="练习模式">
    <button type="button" class="secondary" data-chat-mode="guided" aria-pressed="${mode !== "challenge"}">引导模式</button>
    <button type="button" class="secondary" data-chat-mode="challenge" aria-pressed="${mode === "challenge"}">挑战模式</button>
  </div>`;
}

function chatHome(mode = "guided", focus) {
  view = { name: "chat-home", mode };
  session = undefined;
  updateNav("chat");
  show(`<section class="workspace open-workspace chat" aria-labelledby="chat-title">
    <header class="workspace-header"><h1 id="chat-title">模拟聊天</h1>${chatModes(mode)}</header>
    <p>${mode === "challenge" ? "根据普通话回复意图直接打粤拼，卡住时可以显示粤语汉字。" : "选一个场景，先选粤语回复，再用粤拼发出消息。"}</p>
    <div class="chat-scenes">${chatScenes.map(scene => `
      <button class="secondary" type="button" data-chat-scene="${scene.id}">
        <strong>${scene.title}</strong><span>${scene.description}</span>
      </button>`).join("")}</div>
  </section>`, focus);
}

function chatMessageLine(text, speaker) {
  return `<div class="chat-message-line">
    <p lang="yue-Hant">${text}</p><button type="button" class="chat-replay" data-chat-replay="${speaker}" aria-label="重听这条消息">重听</button>
  </div>`;
}

function chatThread(scene, branch, game) {
  const received = message => `<li class="chat-bubble chat-received">
    <p class="meta">对方</p>${chatMessageLine(message.text, "male")}
    <details><summary>普通话释义</summary><p>${message.meaning}</p></details>
  </li>`;
  const sent = (item, round) => {
    const reply = chatReplies(item)[game.sent?.[round] ?? 0] ?? item;
    return `<li class="chat-bubble chat-sent"><p class="meta">你</p>${chatMessageLine(reply.text, "female")}</li>`;
  };
  return `<ol class="chat-thread" aria-label="对话消息">
    ${received(scene.opening)}
    ${game.round >= 1 ? sent(branch.first, 0) + received(branch.incoming) : ""}
    ${game.round >= 2 ? sent(branch.second, 1) + received(branch.closing) : ""}
  </ol>`;
}

function chatReplies(item) {
  return [item, ...item.variants];
}

function chatExercise(item, game) {
  const challenge = game.mode === "challenge";
  return `${game.stage === "transfer" ? "" : '<p class="meta">你想回复</p>'}
    <h2 id="chat-task" tabindex="-1">${item.meaning}</h2>
    ${game.selected || challenge ? `<form id="chat-form" novalidate>
      ${challenge ? `<button type="button" class="secondary" data-chat-reveal aria-controls="chat-revealed" aria-expanded="${Boolean(game.revealed)}">${game.revealed ? "收起粤语汉字" : "显示粤语汉字"}</button>
      <p id="chat-revealed" lang="yue-Hant"${game.revealed ? "" : " hidden"}>${game.revealed ? item.text : ""}</p>
      <label for="chat-answer">输入粤拼</label>` : `<label for="chat-answer" lang="yue-Hant">${item.text}</label>`}
      <textarea id="chat-answer" rows="2" maxlength="640" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="chat-help feedback"></textarea>
      <p id="chat-help" class="meta">输入不带声调数字的粤拼，按 Enter 检查。</p>
      <div class="actions"><button class="primary" type="submit">${game.stage === "transfer" ? "检查答案" : "发送消息"}</button></div>
    </form>` : `<div class="choices" aria-label="选一句粤语回复">${item.choices.map((choice, index) => `
      <button class="secondary" type="button" data-chat-choice="${index}" lang="yue-Hant">${choice}</button>`).join("")}</div>`}
    <p id="feedback" class="feedback" role="status"></p>`;
}

function showChat(game, focus = "#chat-task") {
  const keepPronunciation = view?.name === "chat-game" && view.game === game;
  const scene = chatScenes.find(candidate => candidate.id === game.sceneId);
  const branch = scene.branches[game.branch];
  const item = game.stage === "transfer" ? scene.transfer : [branch?.first, branch?.second][game.round];
  const inChat = game.stage === "chat";
  const completedReply = game.stage === "done" ? chatReplies(scene.transfer)[game.transferReply ?? 0] ?? scene.transfer : undefined;
  view = { name: "chat-game", game };
  session = undefined;
  updateNav("chat");
  show(`<section class="workspace open-workspace chat" aria-labelledby="chat-title">
    <header class="workspace-header">
      <div class="workspace-heading">
        <button class="back back-icon" type="button" data-chat-home aria-label="返回聊天场景"></button>
        <h1 id="chat-title">${scene.title}</h1>
      </div>
      ${chatModes(game.mode)}
    </header>
    ${inChat || game.stage === "summary" ? chatThread(scene, branch, game) : ""}
    <div class="workspace-prompt chat-task">
      ${inChat ? `<p class="meta">第 ${game.round + 1} / 2 轮</p>` : ""}
      ${game.stage === "transfer" ? `<p class="meta">换个情境</p><p>${scene.transferContext}</p>` : ""}
      ${item ? chatExercise(item, game) : inChat ? `
        <h2 id="chat-task" tabindex="-1">你想怎么回复？</h2>
        <div class="choices">${scene.branches.map(({ first }, index) => `
          <button class="secondary" type="button" data-chat-branch="${index}">${first.meaning}</button>`).join("")}</div>` : `
        <h2 id="chat-task" tabindex="-1">${game.stage === "summary" ? "对话完成" : "换情境练习完成"}</h2>
        ${completedReply ? `<div class="chat-bubble chat-sent chat-transfer-answer">${chatMessageLine(completedReply.text, "female")}<code>${completedReply.answer}</code></div>` : ""}
        <p>${scene.takeaway}</p>
        <div class="actions">${game.stage === "summary" ? '<button class="primary" type="button" data-chat-transfer>换个情境练一练</button>' : '<button class="primary" type="button" data-chat-home>选一个场景</button>'}</div>`}
    </div>
    <p class="meta pronunciation-status" id="pronunciation-status" role="status"></p>
  </section>`, focus, { keepPronunciation });
  if (item && (game.selected || game.mode === "challenge")) {
    const input = document.querySelector("#chat-answer");
    input.value = game.draft;
    input.addEventListener("input", () => { game.draft = input.value; });
  }
  if (game.message) feedback(game.message);
  document.querySelector(focus)?.scrollIntoView({ block: "nearest" });
}

function newChat(sceneId, mode) {
  showChat({ sceneId, mode, stage: "chat", branch: null, round: 0, selected: false, draft: "", message: "", sent: [] });
  const scene = chatScenes.find(scene => scene.id === sceneId);
  queueChatAudio({ text: scene.opening.text, speaker: "male" });
}

function chatItem(game) {
  const scene = chatScenes.find(candidate => candidate.id === game.sceneId);
  if (game.stage === "transfer") return scene.transfer;
  const branch = scene.branches[game.branch];
  return game.round === 0 ? branch.first : branch.second;
}

function chooseChatReply(game, index) {
  const item = chatItem(game);
  if (item.choices[index] === item.text) {
    game.selected = true;
    game.message = "";
    showChat(game, "#chat-answer");
  } else {
    addToReview(`chat-${game.sceneId}:${item.id}`);
    game.message = "这句的意思不一样，再选一句试试。";
    feedback(game.message);
  }
}

function sendChatReply() {
  const game = view.game;
  const item = chatItem(game);
  const input = document.querySelector("#chat-answer");
  game.draft = input.value;
  const answer = compact(input.value, true);
  const challenge = game.mode === "challenge";
  const replies = challenge ? chatReplies(item) : [item];
  const matchIndex = replies.findIndex(candidate => compact(candidate.answer) === answer);
  if (!/^[a-z]+$/.test(answer)) {
    game.message = "请输入英文字母。音节之间可以加空格。";
  } else if (matchIndex === -1) {
    addToReview(`chat-${game.sceneId}:${item.id}`);
    if (challenge && !game.revealed) {
      game.message = "这次没拼对。可以修改粤拼，或查看一句粤语写法。";
    } else {
      const characters = mistakeCharacters(item, spellingMistakes(input.value, item.answer));
      game.message = `请检查${characters.map(character => `「${character}」`).join(" ")}。`;
    }
  } else {
    const messages = [{ text: replies[matchIndex].text, speaker: "female" }];
    game.selected = false;
    game.revealed = false;
    game.draft = "";
    game.message = "";
    if (game.stage === "transfer") {
      game.transferReply = matchIndex;
      game.stage = "done";
    } else {
      game.sent ??= [];
      game.sent[game.round] = matchIndex;
      const branch = chatScenes.find(scene => scene.id === game.sceneId).branches[game.branch];
      const received = game.round === 0 ? branch.incoming : branch.closing;
      messages.push({ text: received.text, speaker: "male" });
      if (++game.round === 2) game.stage = "summary";
    }
    showChat(game);
    queueChatAudio(...messages);
    return;
  }
  feedback(game.message);
  input.focus();
}

function handleChatClick(button) {
  const mode = view.game?.mode ?? view.mode ?? "guided";
  const requestedMode = button.dataset.chatMode;
  if (button.hasAttribute("data-chat-home")) chatHome(mode);
  if (button.dataset.chatScene) newChat(button.dataset.chatScene, mode);
  if (requestedMode && requestedMode !== mode) {
    const focus = `[data-chat-mode="${requestedMode}"]`;
    if (view.name === "chat-home") chatHome(requestedMode, focus);
    else {
      const game = view.game;
      game.mode = requestedMode;
      game.revealed = false;
      game.message = "";
      showChat(game, focus);
    }
  }
  if (view.name !== "chat-game") return;
  const game = view.game;
  if (button.hasAttribute("data-chat-replay")) {
    replayChatAudio(button.closest(".chat-message-line").querySelector("p").textContent, button.dataset.chatReplay);
  }
  if (button.dataset.chatBranch !== undefined) {
    game.branch = Number(button.dataset.chatBranch);
    showChat(game);
  }
  if (button.dataset.chatChoice !== undefined) chooseChatReply(game, Number(button.dataset.chatChoice));
  if (button.hasAttribute("data-chat-reveal")) {
    game.revealed = !game.revealed;
    button.setAttribute("aria-expanded", String(game.revealed));
    button.textContent = game.revealed ? "收起粤语汉字" : "显示粤语汉字";
    const hint = document.querySelector("#chat-revealed");
    hint.hidden = !game.revealed;
    hint.textContent = game.revealed ? chatItem(game).text : "";
    if (!game.revealed) {
      game.message = "";
      feedback("");
    }
  }
  if (button.hasAttribute("data-chat-transfer")) {
    game.stage = "transfer";
    showChat(game);
  }
}
