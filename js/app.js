"use strict";

const lessons = lessonGroups.flatMap(group => group.lessons);
const advancedLessonIds = new Set(
  lessonGroups.find(group => group.id === "advanced").lessons.map(lesson => lesson.id)
);
const storageKey = "sikdaa-progress-v1";
const wrongAttemptsForAnswer = 3;
const sessionKey = "sikdaa-view-v1";
const chatItemIds = new Set(chatItems.map(([id]) => id));
const allItems = new Map([
  ...lessons.flatMap(lesson => lesson.items.map(item => [lesson.id + ":" + item.id, item])),
  ...chatItems
]);
const app = document.querySelector("#app");
let progress = readProgress();
let session;
let view;
let activePronunciation;
window.speechSynthesis?.getVoices();

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return {
      completed: Array.isArray(saved?.completed) ?
        [...new Set(saved.completed.filter(id => lessons.some(lesson => lesson.id === id)))] : [],
      review: Array.isArray(saved?.review) ?
        [...new Set(saved.review.filter(id => allItems.has(id)))] : []
    };
  } catch {
    return { completed: [], review: [] };
  }
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    // The current tab can still continue if browser storage is unavailable.
  }
}

function updateNav(view) {
  for (const button of document.querySelectorAll("nav [data-go]")) {
    if (button.dataset.go === view) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
}

function show(markup, focus = "#app", { keepPronunciation = false } = {}) {
  if (!keepPronunciation) {
    stopPronunciation();
    stopChatAudio();
  }
  app.innerHTML = markup;
  if (keepPronunciation) updateChatAudioStatus();
  document.querySelector(focus)?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function home() {
  view = { name: "home" };
  session = undefined;
  updateNav("home");
  const next = lessons.find(lesson => !progress.completed.includes(lesson.id));
  const action = next
    ? '<button class="primary" type="button" data-lesson="' + next.id + '">' +
      (progress.completed.length ? "继续学习" : "开始学习") + '</button>'
    : '<button class="primary" type="button" data-go="review">去复习</button>';
  show(`
    <section class="hero" aria-labelledby="title">
      <div>
        <h1 id="title" lang="yue-Hant">學粵拼，<br>識打廣東話。</h1>
        <p>从熟悉的普通话入手，学粤拼，打出地道的粤语口语。练习时只打字母，声调数字可以省略。</p>
        ${action}
      </div>
      <div class="type-specimen" aria-hidden="true">
        <div class="type-sample">sik daa</div>
        <div class="type-caption"><span lang="yue-Hant">識打</span><span>粤拼</span></div>
      </div>
    </section>
    ${lessonGroups.map(renderGroup).join("")}`);
}

function renderGroup(group) {
  const completed = group.lessons.filter(lesson => progress.completed.includes(lesson.id)).length;
  return `<section class="lesson-group" aria-labelledby="${group.id}-title">
      <div class="section-head">
        <h2 id="${group.id}-title">${group.title}</h2>
        <p class="meta">已完成 ${completed} / ${group.lessons.length} 课</p>
      </div>
      <ul class="lesson-grid">${group.lessons.map(lesson => `
        <li>
          <button type="button" class="lesson" data-lesson="${lesson.id}" aria-labelledby="course-${lesson.id}-title" aria-describedby="course-${lesson.id}-description course-${lesson.id}-details">
            <span class="lesson-title" id="course-${lesson.id}-title">${lesson.title}</span>
            <span class="lesson-description" id="course-${lesson.id}-description">${lesson.description}</span>
            <span class="lesson-foot" id="course-${lesson.id}-details">
              <span class="lesson-code">${lesson.label}</span><span>${lesson.items.length} 道练习</span>
              ${progress.completed.includes(lesson.id) ? '<strong>已完成，可重练</strong>' : ""}
            </span>
          </button>
        </li>`).join("")}</ul>
    </section>`;
}

function renderRules(lesson) {
  return `<div class="rules">${lesson.rules.map(({ title, body, examples }) => `
    <article class="rule">
      <h3>${title}</h3><p>${body}</p>
      <dl class="examples">${examples.map(([text, spelling]) => `
        <div class="example"><dt lang="yue-Hant">${text}</dt><dd><code>${spelling}</code></dd></div>`
      ).join("")}</dl>
    </article>`).join("")}</div>`;
}

function intro(lesson) {
  view = { name: "intro", lessonId: lesson.id };
  session = undefined;
  updateNav("home");
  show(`<section class="workspace open-workspace" aria-labelledby="lesson-title">
    <header class="workspace-header">
      <div class="workspace-heading">
        <button class="back back-icon" type="button" data-go="home" aria-label="返回课程"></button>
        <h1 id="lesson-title">${lesson.title}</h1>
      </div>
      <span class="lesson-code">${lesson.label}</span>
    </header>
    <div class="lesson-rules">
      <p>${lesson.description}</p>
      <h2 class="rules-title">先学规则</h2>
      ${renderRules(lesson)}
      <button class="primary" type="button" data-start="${lesson.id}">开始练习</button>
    </div></section>`);
}

function start(lesson) {
  session = {
    lesson,
    ids: lesson ? lesson.items.map(item => lesson.id + ":" + item.id) : [...progress.review],
    index: 0,
    cleanCount: 0
  };
  nextItem();
}

function nextItem() {
  session.itemId = session.ids[session.index];
  session.item = allItems.get(session.itemId);
  session.needsReview = false;
  session.solved = false;
  session.matchedAnswer = undefined;
  session.mistakes = [];
  session.hintUsed = false;
  session.wrongAttempts = 0;
  session.answerRevealed = false;
  exercise(Boolean(session.item.choices));
}

function exercise(choose) {
  view = { name: "exercise", choose };
  const { item, lesson, index, ids } = session;
  const title = lesson?.title ?? "错题复习";
  const inputAttributes = 'id="answer" name="answer" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入字母" aria-describedby="input-help feedback"';
  show(`<section class="workspace open-workspace exercise" aria-labelledby="exercise-title">
    <header class="workspace-header">
      <div class="workspace-heading">
        ${lesson ? '<button class="back back-icon" type="button" data-go="home" aria-label="返回课程"></button>'
          : '<button class="back back-icon" type="button" data-go="review" aria-label="返回复习"></button>'}
        <h1 id="exercise-title">${title}</h1>
      </div>
      <span class="meta">第 ${index + 1} / ${ids.length} 题</span>
    </header>
    <div class="track" role="progressbar" aria-label="已完成题数" aria-valuemin="0" aria-valuemax="${ids.length}" aria-valuenow="${index}"><span style="width:${index / ids.length * 100}%"></span></div>
    <div class="workspace-prompt exercise-prompt">
      ${item.context ? `<p class="scene-context"><strong>场景</strong> ${item.context}</p>` : ""}
      <p class="meta">${choose ? "普通话" : item.choices ? "粤语口语" : "粤语"}</p>
      <h2${item.context ? ' class="sentence-prompt"' : ""} lang="${choose ? "zh-Hans" : "yue-Hant"}">${choose ? item.meaning : item.text}</h2>
      ${choose ? "" : '<p class="muted">' + item.meaning + '</p>'}
      ${choose ? "" : `<div class="exercise-tools">
        <button class="secondary pronunciation" type="button" id="play-pronunciation">听粤语发音</button>
      </div>`}
      ${choose ? "" : '<p class="meta pronunciation-status" id="pronunciation-status" role="status"></p>'}
    </div>
    ${choose ? `<p>这句话用粤语口语怎么说？</p><div class="choices">${item.choices.map((choice, i) =>
      '<button class="secondary" type="button" data-choice="' + i + '" lang="yue-Hant">' + choice + '</button>').join("")}</div>`
      : `<form id="typing-form" novalidate>
        <label for="answer">输入粤拼</label>
        ${item.context ? `<textarea ${inputAttributes} rows="2"></textarea>` : `<input ${inputAttributes} type="text">`}
        <p id="input-help" class="meta">${item.context
          ? "可以分段打。空格和标点可省略，按 Enter 检查答案。"
          : "只打字母就行。音节之间可以留空格，也可以连着打。"}</p>
        <p id="spelling-mistakes" class="spelling-mistakes" role="status" hidden></p>
        <div id="hint-text" class="hint" hidden></div>
        <div id="answer-guide" class="hint" hidden>
          <p>照着下面的粤拼打对一遍，就可以继续。</p>
          <code id="shown-answer"></code>
        </div>
        <div class="actions"><button type="button" class="secondary" id="hint-button" aria-expanded="false" aria-controls="hint-text">提示</button>
        <button type="button" class="secondary" id="reveal-answer" aria-controls="answer-guide" hidden>查看答案</button>
        <button type="button" class="secondary" id="lesson-results" hidden>查看本课结果</button>
        <button type="submit" class="primary" id="submit-answer">检查答案</button></div>
      </form>`}
    <p id="feedback" class="feedback" role="status" aria-live="polite"></p>
    ${lesson ? `<details class="rule-review">
      <summary>回看本课规则</summary>
      ${renderRules(lesson)}
    </details>` : ""}
  </section>`, choose ? "#app" : "#answer");
}

function cantoneseVoice(voices) {
  const cantonese = voices.filter(voice => {
    const locale = voice.lang.replaceAll("_", "-").toLowerCase();
    if (/mandarin|普通话|普通話|国语|國語/i.test(voice.name)) return false;
    return /^(?:zh-)?yue(?:-|$)|^zh(?:-hant)?-hk(?:-|$)/.test(locale)
      || /cantonese|粤语|粵語|广东话|廣東話/i.test(voice.name);
  });
  return cantonese.find(voice => voice.localService) ?? cantonese[0];
}

function pronunciationStatus(message) {
  const status = document.querySelector("#pronunciation-status");
  if (status) status.textContent = message;
}

function playPronunciation(text) {
  const synthesis = window.speechSynthesis;
  if (!synthesis || !window.SpeechSynthesisUtterance) {
    pronunciationStatus("当前浏览器不支持语音播放。");
    return;
  }

  const voice = cantoneseVoice(synthesis.getVoices());
  if (!voice) {
    pronunciationStatus("暂时找不到粤语语音。可在系统的朗读语音设置中添加粤语，再刷新页面。");
    return;
  }

  stopPronunciation();
  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.9;
  activePronunciation = utterance;
  utterance.onend = () => finishPronunciation(utterance, "");
  utterance.onerror = () => finishPronunciation(utterance, "粤语发音暂时无法播放，请重试。");
  pronunciationStatus("正在播放粤语发音…");
  synthesis.speak(utterance);
}

function finishPronunciation(utterance, message) {
  if (activePronunciation !== utterance) return;
  activePronunciation = undefined;
  pronunciationStatus(message);
}

function stopPronunciation() {
  if (!activePronunciation) return;
  activePronunciation = undefined;
  window.speechSynthesis.cancel();
}

function requireReview() {
  session.needsReview = true;
  addToReview(session.itemId);
}

function addToReview(itemId) {
  if (!progress.review.includes(itemId)) {
    progress.review.push(itemId);
    saveProgress();
  }
}

function compact(value, allowPunctuation = false) {
  const letters = value.toLowerCase().replace(/\s+/g, "");
  return allowPunctuation ? letters.replace(/[,.!?;:，。！？；：、]/g, "") : letters;
}

function feedback(message, good = false) {
  const output = document.querySelector("#feedback");
  output.textContent = message;
  output.classList.toggle("good", good);
}

// Align uninterrupted input by letter so one deletion does not mark the rest of the sentence.
function spellingMistakes(input, expected) {
  const syllables = expected.split(" ");
  const typedSyllables = input.toLowerCase().match(/[a-z]+/g) ?? [];
  if (typedSyllables.length === syllables.length) {
    return syllables.flatMap((syllable, index) => syllable === typedSyllables[index] ? [] : [index]);
  }

  const owners = syllables.flatMap((syllable, index) => Array(syllable.length).fill(index));
  const target = syllables.join("");
  const typed = typedSyllables.join("");
  const costs = Array.from({ length: target.length + 1 }, () => Array(typed.length + 1).fill(0));
  for (let i = 0; i <= target.length; i++) costs[i][0] = i;
  for (let j = 0; j <= typed.length; j++) costs[0][j] = j;
  for (let i = 1; i <= target.length; i++) {
    for (let j = 1; j <= typed.length; j++) {
      costs[i][j] = Math.min(costs[i - 1][j] + 1, costs[i][j - 1] + 1,
        costs[i - 1][j - 1] + Number(target[i - 1] !== typed[j - 1]));
    }
  }

  const wrong = new Set();
  let i = target.length;
  let j = typed.length;
  while (i || j) {
    if (i && j && target[i - 1] === typed[j - 1]) {
      i--;
      j--;
    } else if (i && j && costs[i][j] === costs[i - 1][j - 1] + 1) {
      wrong.add(owners[--i]);
      j--;
    } else if (i && costs[i][j] === costs[i - 1][j] + 1) {
      wrong.add(owners[--i]);
    } else {
      wrong.add(owners[Math.max(0, i - 1)]);
      j--;
    }
  }
  return [...wrong].sort((a, b) => a - b);
}

function mistakeCharacters(item, indices) {
  const characters = item.text.match(/\p{Script=Han}/gu);
  return indices.map(index => characters[index]);
}

function showSpellingMistakes(indices) {
  session.mistakes = indices;
  const output = document.querySelector("#spelling-mistakes");
  output.hidden = !indices.length;
  if (!indices.length) {
    output.textContent = "";
    return;
  }
  output.innerHTML = "请检查 " + mistakeCharacters(session.item, indices).map(character =>
    `<span lang="yue-Hant">「${character}」</span>`
  ).join(" ");
}

function checkAnswer() {
  if (session.solved) {
    session.index++;
    if (session.index < session.ids.length) {
      nextItem();
    } else {
      const next = followingLesson(session.lesson);
      if (next) intro(next);
      else finish();
    }
    return;
  }

  const input = document.querySelector("#answer");
  showSpellingMistakes([]);
  const isChatItem = chatItemIds.has(session.itemId);
  const answer = compact(input.value, Boolean(session.item.context) || isChatItem);
  if (!answer || !/^[a-z]+$/.test(answer)) {
    feedback("请输入英文字母。音节之间可以加空格。");
    input.focus();
    return;
  }
  const accepted = session.answerRevealed
    ? [session.item.answer]
    : [session.item.answer, ...(session.item.alternates ?? [])];
  const match = accepted.find(candidate => compact(candidate) === answer);
  if (!match) {
    requireReview();
    if (isChatItem || advancedLessonIds.has(session.itemId.split(":", 1)[0])) {
      showSpellingMistakes(spellingMistakes(input.value, session.item.answer));
    }
    if (session.answerRevealed) {
      feedback("还没打对。请对照上面的答案再试一次。");
    } else {
      session.wrongAttempts++;
      const canReveal = canRevealAnswer();
      document.querySelector("#reveal-answer").hidden = !canReveal;
      feedback(canReveal ? "可以再试一次，也可以查看答案。" : "拼写还不对。可以看看提示，再试一次。");
    }
    input.focus();
    return;
  }

  session.solved = true;
  session.matchedAnswer = match;
  if (!session.needsReview) session.cleanCount++;
  if (!session.lesson && !session.needsReview) {
    progress.review = progress.review.filter(id => id !== session.itemId);
    saveProgress();
  }
  if (session.lesson && session.index === session.ids.length - 1
      && !progress.completed.includes(session.lesson.id)) {
    progress.completed.push(session.lesson.id);
    saveProgress();
  }
  showSolvedAnswer();
  playPronunciation(session.item.text);
}

function showSolvedAnswer() {
  document.querySelector("#answer").readOnly = true;
  document.querySelector("#hint-button").disabled = true;
  document.querySelector("#reveal-answer").hidden = true;
  const submit = document.querySelector("#submit-answer");
  const last = session.index === session.ids.length - 1;
  const next = last && followingLesson(session.lesson);
  document.querySelector("#lesson-results").hidden = !next;
  submit.textContent = next ? "继续下一课" : last ? "查看结果" : "下一题";
  submit.focus();
  feedback("打对了！" + session.item.text + " · " + session.matchedAnswer, true);
}

function revealHint() {
  const hint = document.querySelector("#hint-text");
  const button = document.querySelector("#hint-button");
  if (hint.hidden) {
    requireReview();
    session.hintUsed = true;
    hint.textContent = session.item.tip;
    hint.hidden = false;
    button.setAttribute("aria-expanded", "true");
    button.textContent = "收起提示";
    if (canRevealAnswer()) {
      document.querySelector("#reveal-answer").hidden = false;
      feedback("可以再试一次，也可以查看答案。");
    }
  }
}

function canRevealAnswer(attempt = session) {
  return attempt.hintUsed && attempt.wrongAttempts >= wrongAttemptsForAnswer
    && !attempt.solved && !attempt.answerRevealed;
}

function revealAnswer() {
  if (!canRevealAnswer()) return;
  session.answerRevealed = true;
  document.querySelector("#answer").value = "";
  showSpellingMistakes([]);
  showAnswerGuide();
  document.querySelector("#answer").focus();
  feedback("请亲手把答案打一遍。");
}

function showAnswerGuide() {
  document.querySelector("#reveal-answer").hidden = true;
  document.querySelector("#shown-answer").textContent = session.item.answer;
  document.querySelector("#answer-guide").hidden = false;
  const input = document.querySelector("#answer");
  input.setAttribute("aria-describedby", "answer-guide feedback");
  document.querySelector("#submit-answer").textContent = "检查重打";
}

function followingLesson(lesson) {
  return lesson && lessons[lessons.indexOf(lesson) + 1];
}

function finish() {
  view = { name: "finish" };
  const { lesson, ids, cleanCount } = session;
  const next = followingLesson(lesson);
  show(`<section class="workspace open-workspace summary" aria-labelledby="summary-title">
    <header class="workspace-header"><h1 id="summary-title">${lesson ? "本课完成！" : "复习完成！"}</h1></header>
    <p>完成 ${ids.length} 题，其中 ${cleanCount} 题一次答对且没有用提示。</p>
    <p class="muted">${progress.review.length ? "还有 " + progress.review.length + " 题待复习。" : "目前没有待复习的题目。"}</p>
    <div class="actions">
      <button class="secondary" type="button" data-go="home">返回课程</button>
      ${next ? '<button class="primary" type="button" data-lesson="' + next.id + '">下一课</button>'
        : progress.review.length ? '<button class="primary" type="button" data-go="review">去复习</button>' : ""}
    </div></section>`);
}

function review() {
  view = { name: "review" };
  session = undefined;
  updateNav("review");
  show(`<section class="workspace open-workspace summary" aria-labelledby="review-title">
    <header class="workspace-header"><h1 id="review-title">错题复习</h1></header>
    ${progress.review.length ? `
      <p>答错或看过提示的题会收在这里。下次自己一次答对，就可以把它从列表里划掉。</p>
      <ul class="review-list">${progress.review.map(id => {
        const item = allItems.get(id);
        return item.choices ? `<li><p>${item.meaning}</p></li>` : `<li>
          <p lang="yue-Hant">${item.text}</p>
          <p class="meta">${item.meaning}</p>
        </li>`;
      }).join("")}</ul>
      <div><button class="primary" type="button" data-start="review">复习 ${progress.review.length} 题</button></div>`
      : `<p>目前没有待复习的题目。</p><div><button class="primary" type="button" data-go="home">查看课程</button></div>`}
  </section>`);
}

function saveView() {
  if (view.name === "lab") saveLabPractice(view.practice);
  try {
    const snapshot = { ...view };
    if (session) {
      const { item, lesson, ...attempt } = session;
      snapshot.attempt = { ...attempt, lessonId: lesson?.id };
    }
    if (view.name === "exercise" && !view.choose) {
      snapshot.draft = document.querySelector("#answer").value;
      snapshot.hintOpen = !document.querySelector("#hint-text").hidden;
    }
    sessionStorage.setItem(sessionKey, JSON.stringify(snapshot));
  } catch {
    // The current tab can continue even when storage is unavailable.
  }
}

function restoreView() {
  try {
    const snapshot = JSON.parse(sessionStorage.getItem(sessionKey));
    if (!snapshot) return false;
    const lessonId = snapshot.attempt?.lessonId ?? snapshot.lessonId;
    const lesson = lessons.find(candidate => candidate.id === lessonId);
    if (lessonId && !lesson) return false;
    if (snapshot.name === "intro" && lesson) {
      intro(lesson);
      return true;
    }
    if (snapshot.name === "review") {
      review();
      return true;
    }
    if (snapshot.name === "lab") {
      typingLab(readLabPractice(snapshot.practice));
      saveView();
      return true;
    }
    if (snapshot.name === "chat-home") {
      chatHome(snapshot.mode);
      return true;
    }
    if (snapshot.name === "chat-game") {
      showChat(snapshot.game);
      return true;
    }
    const attempt = snapshot.attempt;
    if (!Array.isArray(attempt?.ids) || !attempt.ids.length || !attempt.ids.every(id => allItems.has(id))) return false;
    if (snapshot.name === "finish") {
      session = { ...attempt, lesson };
      updateNav(lesson ? "home" : "review");
      finish();
      return true;
    }
    const itemId = attempt.ids[attempt.index];
    if (snapshot.name !== "exercise" || !itemId) return false;
    session = { ...attempt, itemId, item: allItems.get(itemId), lesson };
    updateNav(lesson ? "home" : "review");
    exercise(Boolean(snapshot.choose));
    if (!snapshot.choose) {
      document.querySelector("#answer").value = snapshot.draft ?? "";
      if (snapshot.hintOpen) revealHint();
      if (session.answerRevealed) showAnswerGuide();
      else document.querySelector("#reveal-answer").hidden = !canRevealAnswer();
      showSpellingMistakes(session.mistakes ?? []);
      if (session.solved) showSolvedAnswer();
    }
    return true;
  } catch {
    return false;
  }
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.go === "home") home();
  if (button.dataset.go === "lab" && view.name !== "lab") typingLab();
  if (button.dataset.go === "chat") chatHome(view.game?.mode ?? view.mode);
  if (button.dataset.go === "review") review();
  if (button.dataset.lesson) intro(lessons.find(lesson => lesson.id === button.dataset.lesson));
  if (button.dataset.start) start(lessons.find(lesson => lesson.id === button.dataset.start));
  if (button.dataset.choice !== undefined) {
    if (session.item.choices[Number(button.dataset.choice)] === session.item.text) {
      exercise(false);
    } else {
      requireReview();
      button.classList.add("wrong");
      button.disabled = true;
      feedback("这个选项的意思不一样。再想想粤语会怎么说。");
      document.querySelector(".choices button:not(:disabled)")?.focus();
    }
  }
  if (button.id === "play-pronunciation") playPronunciation(session.item.text);
  if (button.id === "lesson-results") finish();
  if (button.id === "reveal-answer") revealAnswer();
  if (button.id === "hint-button") {
    const hint = document.querySelector("#hint-text");
    if (hint.hidden) revealHint();
    else {
      hint.hidden = true;
      button.setAttribute("aria-expanded", "false");
      button.textContent = "提示";
    }
  }
  handleChatClick(button);
  saveView();
});

app.addEventListener("toggle", event => {
  if (event.target.matches(".rule-review") && event.target.open && !session.solved) {
    requireReview();
    saveView();
  }
}, true);

app.addEventListener("keydown", event => {
  if (!event.target.matches("textarea#answer, textarea#lab-answer, textarea#chat-answer") || event.key !== "Enter" || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  if (event.target.id === "lab-answer" && event.repeat) return;
  event.target.form.requestSubmit();
});

function blockAnswerTransfer(event) {
  const attempt = event.target.id === "answer" ? session
    : event.target.id === "lab-answer" && view.name === "lab" ? view.practice : undefined;
  if (!attempt?.answerRevealed || attempt.solved) return;
  event.preventDefault();
  feedback("请对照答案亲手打一遍。");
}

for (const type of ["paste", "drop"]) {
  app.addEventListener(type, blockAnswerTransfer);
}

app.addEventListener("beforeinput", event => {
  if (event.inputType === "insertFromPaste" || event.inputType === "insertFromDrop") {
    blockAnswerTransfer(event);
  }
});

app.addEventListener("submit", event => {
  if (event.target.id !== "typing-form" && event.target.id !== "chat-form") return;
  event.preventDefault();
  if (event.target.id === "chat-form") sendChatReply();
  else checkAnswer();
  saveView();
});

app.addEventListener("input", saveView);
if (!restoreView()) home();
