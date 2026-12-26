"use strict";

const lessons = lessonGroups.flatMap(group => group.lessons);
const storageKey = "sikdaa-progress-v1";
const wrongAttemptsForAnswer = 3;
const allItems = new Map(lessons.flatMap(lesson =>
  lesson.items.map(item => [lesson.id + ":" + item.id, item])
));
const app = document.querySelector("#app");
let progress = readProgress();
let session;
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
  updateNav();
}

function updateNav(view) {
  if (view) {
    for (const button of document.querySelectorAll("nav [data-go]")) {
      if (button.dataset.go === view) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
  }
  document.querySelector("#review-nav").textContent =
    progress.review.length ? "复习 · " + progress.review.length : "复习";
}

function show(markup, focus = "#app") {
  stopPronunciation();
  app.innerHTML = markup;
  document.querySelector(focus)?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function home() {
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
        <h1 id="title">學粵拼，<br><span>識打廣東話。</span></h1>
        <p>从熟悉的普通话入手，学粤拼，打出地道的粤语口语。练习时只打字母，声调数字可以省略。</p>
        ${action}
      </div>
      <div class="art" aria-hidden="true">
        <div class="art-screen"><strong>識打</strong><span>sik daa</span></div>
        <div class="art-keys"><span class="lit">S</span><span>I</span><span>K</span><span>J</span>
        <span class="lit">D</span><span class="lit">A</span><span>N</span><span>G</span></div>
      </div>
    </section>
    ${lessonGroups.map(renderGroup).join("")}`);
}

function renderGroup(group) {
  const completed = group.lessons.filter(lesson => progress.completed.includes(lesson.id)).length;
  return `<section aria-labelledby="${group.id}-title">
      <div class="section-head">
        <h2 id="${group.id}-title">${group.title}</h2>
        <p class="meta">已完成 ${completed} / ${group.lessons.length} 课</p>
      </div>
      ${group.source ? `<p class="source-note">拼写规则参考 <a href="${group.source}" target="_blank" rel="noopener noreferrer">粤拼网《我只会普通话拼音》</a>。</p>` : ""}
      <div class="lesson-grid">${group.lessons.map(lesson => `
        <button type="button" class="lesson" data-lesson="${lesson.id}">
          <div class="lesson-top"><span class="lesson-code">${lesson.label}</span></div>
          <h3>${lesson.title}</h3><p>${lesson.description}</p>
          <div class="lesson-foot"><span>${lesson.items.length} 道练习</span><strong>${progress.completed.includes(lesson.id) ? "已完成 · 重练" : "开始"}</strong></div>
        </button>`).join("")}</div>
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
  session = undefined;
  updateNav("home");
  show(`<section class="workspace">
    <button class="back" type="button" data-go="home">返回课程</button>
    <div class="panel">
      <div class="panel-top"><h2>${lesson.title}</h2><span class="lesson-code">${lesson.label}</span></div>
      <p>${lesson.description}</p>
      <h3 class="rules-title">先学规则</h3>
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
  session.hintUsed = false;
  session.wrongAttempts = 0;
  session.answerRevealed = false;
  exercise(Boolean(session.item.choices));
}

function exercise(choose) {
  const { item, lesson, index, ids } = session;
  const title = lesson?.title ?? "错题复习";
  const returning = lesson ? "home" : "review";
  const inputAttributes = 'id="answer" name="answer" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入字母" aria-describedby="input-help feedback"';
  show(`<section class="workspace">
    <button class="back" type="button" data-go="${returning}">${lesson ? "返回课程" : "返回复习"}</button>
    <div class="panel">
      <div class="panel-top"><h2>${title}</h2><span class="meta">第 ${index + 1} / ${ids.length} 题</span></div>
      <div class="track" role="progressbar" aria-label="已完成题数" aria-valuemin="0" aria-valuemax="${ids.length}" aria-valuenow="${index}"><span style="width:${index / ids.length * 100}%"></span></div>
      ${item.context ? `<p class="scene-context"><strong>场景</strong> ${item.context}</p>` : ""}
      <div class="prompt${item.context ? " prompt-scene" : ""}">
        <p class="meta">${choose ? "普通话" : item.choices ? "粤语口语" : "粤语"}</p>
        <div class="prompt-heading">
          <h3 lang="${choose ? "zh-Hans" : "yue-Hant"}">${choose ? item.meaning : item.text}</h3>
          ${choose ? "" : `<button class="secondary pronunciation" type="button" id="play-pronunciation">听粤语发音</button>`}
        </div>
        ${choose ? "" : '<p class="muted">' + item.meaning + '</p>'}
        ${choose ? "" : '<p class="meta pronunciation-status" id="pronunciation-status" role="status"></p>'}
        ${item.source ? `<a class="excerpt-source" href="${item.source}" target="_blank" rel="noopener noreferrer">查看文字出处</a>` : ""}
      </div>
      ${choose ? `<p>这句话用粤语口语怎么说？</p><div class="choices">${item.choices.map((choice, i) =>
        '<button class="secondary" type="button" data-choice="' + i + '" lang="yue-Hant">' + choice + '</button>').join("")}</div>`
        : `<form id="typing-form" novalidate>
          <label for="answer">输入粤拼</label>
          ${item.context ? `<textarea ${inputAttributes} rows="2"></textarea>` : `<input ${inputAttributes} type="text">`}
          <p id="input-help" class="meta">${item.context
            ? "可以分段打。空格和标点可省略，按 Enter 检查答案。"
            : "只打字母就行。音节之间可以留空格，也可以连着打。"}</p>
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
    </div></section>`, choose ? "#app" : "#answer");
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

function playPronunciation(text) {
  const status = document.querySelector("#pronunciation-status");
  const synthesis = window.speechSynthesis;
  if (!synthesis || !window.SpeechSynthesisUtterance) {
    status.textContent = "当前浏览器不支持语音播放。";
    return;
  }

  const voice = cantoneseVoice(synthesis.getVoices());
  if (!voice) {
    status.textContent = "暂时找不到粤语语音。可在系统的朗读语音设置中添加粤语，再刷新页面。";
    return;
  }

  stopPronunciation();
  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.9;
  activePronunciation = utterance;
  status.textContent = "正在播放粤语发音…";
  utterance.onend = () => finishPronunciation(utterance, status, "");
  utterance.onerror = () => finishPronunciation(utterance, status, "粤语发音暂时无法播放，请重试。");
  synthesis.speak(utterance);
}

function finishPronunciation(utterance, status, message) {
  if (activePronunciation !== utterance) return;
  activePronunciation = undefined;
  status.textContent = message;
}

function stopPronunciation() {
  if (!activePronunciation) return;
  activePronunciation = undefined;
  window.speechSynthesis.cancel();
}

function requireReview() {
  session.needsReview = true;
  if (!progress.review.includes(session.itemId)) {
    progress.review.push(session.itemId);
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
  const answer = compact(input.value, Boolean(session.item.context));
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
  if (!session.needsReview) session.cleanCount++;
  if (!session.lesson && !session.needsReview) {
    progress.review = progress.review.filter(id => id !== session.itemId);
    saveProgress();
  }
  input.readOnly = true;
  document.querySelector("#hint-button").disabled = true;
  document.querySelector("#reveal-answer").hidden = true;
  const submit = document.querySelector("#submit-answer");
  const last = session.index === session.ids.length - 1;
  const next = last && followingLesson(session.lesson);
  if (last && session.lesson && !progress.completed.includes(session.lesson.id)) {
    progress.completed.push(session.lesson.id);
    saveProgress();
  }
  document.querySelector("#lesson-results").hidden = !next;
  submit.textContent = next ? "继续下一课" : last ? "查看结果" : "下一题";
  submit.focus();
  feedback("打对了！" + session.item.text + " · " + match, true);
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

function canRevealAnswer() {
  return session.hintUsed && session.wrongAttempts >= wrongAttemptsForAnswer
    && !session.solved && !session.answerRevealed;
}

function revealAnswer() {
  if (!canRevealAnswer()) return;
  session.answerRevealed = true;
  document.querySelector("#reveal-answer").hidden = true;
  document.querySelector("#shown-answer").textContent = session.item.answer;
  document.querySelector("#answer-guide").hidden = false;
  const input = document.querySelector("#answer");
  input.value = "";
  input.setAttribute("aria-describedby", "answer-guide feedback");
  document.querySelector("#submit-answer").textContent = "检查重打";
  input.focus();
  feedback("请亲手把答案打一遍。");
}

function followingLesson(lesson) {
  return lesson && lessons[lessons.indexOf(lesson) + 1];
}

function finish() {
  const { lesson, ids, cleanCount } = session;
  const next = followingLesson(lesson);
  show(`<section class="workspace"><div class="panel summary">
    <h2>${lesson ? "本课完成！" : "复习完成！"}</h2>
    <p>完成 ${ids.length} 题，其中 ${cleanCount} 题一次答对且没有用提示。</p>
    <p class="muted">${progress.review.length ? "还有 " + progress.review.length + " 题待复习。" : "目前没有待复习的题目。"}</p>
    <div class="actions">
      <button class="secondary" type="button" data-go="home">返回课程</button>
      ${next ? '<button class="primary" type="button" data-lesson="' + next.id + '">下一课</button>'
        : progress.review.length ? '<button class="primary" type="button" data-go="review">去复习</button>' : ""}
    </div></div></section>`);
}

function review() {
  session = undefined;
  updateNav("review");
  show(`<section class="workspace"><div class="panel summary">
    <h2>错题复习</h2>
    ${progress.review.length ? `
      <p>答错或看过提示的题会收在这里。下次自己一次答对，就可以把它从列表里划掉。</p>
      <ul class="review-list">${progress.review.map(id => {
        const item = allItems.get(id);
        return "<li>" + (item.choices ? item.meaning : item.text + " · " + item.meaning) + "</li>";
      }).join("")}</ul>
      <div><button class="primary" type="button" data-start="review">复习 ${progress.review.length} 题</button></div>`
      : `<p>目前没有待复习的题目。</p><div><button class="primary" type="button" data-go="home">查看课程</button></div>`}
  </div></section>`);
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.go === "home") home();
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
});

app.addEventListener("toggle", event => {
  if (event.target.matches(".rule-review") && event.target.open && !session.solved) {
    requireReview();
  }
}, true);

app.addEventListener("keydown", event => {
  if (!event.target.matches("textarea#answer") || event.key !== "Enter" || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  event.target.form.requestSubmit();
});

function blockAnswerTransfer(event) {
  if (event.target.id !== "answer" || !session?.answerRevealed || session.solved) return;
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
  if (event.target.id !== "typing-form") return;
  event.preventDefault();
  checkAnswer();
});

home();
