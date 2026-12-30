"use strict";

const labStorageKey = "sikdaa-lab-v1";
let lastLabPractice;

function readLabPractice(fallback = { exampleIndex: 0, draft: "" }) {
  if (lastLabPractice) return lastLabPractice;
  try {
    const stored = JSON.parse(localStorage.getItem(labStorageKey));
    if (Number.isInteger(stored?.exampleIndex) && labExamples[stored.exampleIndex] && typeof stored.draft === "string") {
      return stored;
    }
  } catch {
    // Older sessions and browsers with storage disabled can still open the lab.
  }
  return fallback;
}

function saveLabPractice(practice) {
  lastLabPractice = practice;
  try {
    localStorage.setItem(labStorageKey, JSON.stringify(practice));
  } catch {
    // Keep the current practice available while navigating within this tab.
  }
}

function typingLab(practice = readLabPractice(), focus = "#lab-title", { startAudio = false } = {}) {
  if (!labExamples[practice.exampleIndex]) {
    practice = { ...practice, exampleIndex: 0, draft: practice.custom ? practice.draft : "", solved: false };
  }
  const item = practice.custom ?? labExamples[practice.exampleIndex];
  const dictation = practice.mode === "dictation";
  view = { name: "lab", practice };
  session = undefined;
  updateNav("lab");
  show(`<section class="workspace open-workspace lab" aria-labelledby="lab-title">
    <header class="workspace-header">
      <h1 id="lab-title" tabindex="-1">打字实验室</h1>
      <div class="practice-modes" role="group" aria-label="练习模式">
        <button type="button" class="secondary" data-lab-mode="reading" aria-pressed="${!dictation}">看字练习</button>
        <button type="button" class="secondary" data-lab-mode="dictation" aria-pressed="${dictation}">听写模式</button>
      </div>
    </header>
    <div class="workspace-prompt lab-prompt">
      <h2 id="lab-text" lang="yue-Hant"></h2>
      <div class="lab-prompt-actions">
        <button type="button" class="secondary pronunciation" id="lab-next">换一道例题</button>
        <button type="button" class="secondary pronunciation" id="lab-play">${dictation ? "重听" : "听粤语发音"}</button>
      </div>
      <p class="meta pronunciation-status" id="pronunciation-status" role="status"></p>
    </div>
    <form id="lab-practice">
      <label for="lab-answer">输入粤拼</label>
      <textarea id="lab-answer" rows="2" maxlength="640" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="lab-help feedback"></textarea>
      <p id="lab-help" class="meta">可省略空格和标点，按 Enter 检查。</p>
      <p id="feedback" class="feedback" role="status"></p>
      <p id="lab-hint-text" class="hint" hidden>${dictation ? "点「重听」，分段听，再检查提示里对应位置的音节。" : "从标出的汉字开始检查。可以先用空格把每个音节分开。"}</p>
      <div id="lab-answer-guide" class="hint" hidden>
        <p>照着下面的粤拼打对一遍，就可以继续。</p>
        <code id="lab-shown-answer"></code>
      </div>
      <div class="actions">
        <button type="button" class="secondary" id="lab-hint" aria-expanded="false" aria-controls="lab-hint-text">提示</button>
        <button type="button" class="secondary" id="lab-reveal" aria-controls="lab-answer-guide" hidden>查看答案</button>
        <button type="reset" class="secondary">重练本题</button>
        <button type="submit" class="primary">检查答案</button>
      </div>
    </form>
    <details class="lab-details" id="lab-custom">
      <summary>练自己的句子</summary>
      <form id="lab-custom-form">
        <label for="lab-custom-text">粤语句子</label>
        <input id="lab-custom-text" maxlength="80" required>
        <label for="lab-custom-answer">设定答案（粤拼）</label>
        <input id="lab-custom-answer" maxlength="640" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="lab-custom-help" required>
        <p id="lab-custom-help" class="meta">每个汉字填一个不带声调数字的音节，用空格分开。</p>
        <p id="lab-custom-error" class="feedback" role="status"></p>
        <div class="actions"><button type="submit" class="secondary">练这句话</button></div>
      </form>
    </details>
  </section>`, focus);

  const text = document.querySelector("#lab-text");
  const input = document.querySelector("#lab-answer");
  const form = document.querySelector("#lab-practice");
  const submit = form.querySelector('[type="submit"]');
  const help = document.querySelector("#lab-help");
  const hint = document.querySelector("#lab-hint");
  const hintText = document.querySelector("#lab-hint-text");
  const reveal = document.querySelector("#lab-reveal");
  const guide = document.querySelector("#lab-answer-guide");
  const shownAnswer = document.querySelector("#lab-shown-answer");
  const customText = document.querySelector("#lab-custom-text");
  const customAnswer = document.querySelector("#lab-custom-answer");
  input.value = practice.draft;

  function nextExample() {
    const exampleIndex = (practice.exampleIndex + 1) % labExamples.length;
    typingLab({ exampleIndex, mode: practice.mode, draft: "" }, "#lab-answer", { startAudio: true });
    saveView();
  }

  function showAnswerState() {
    const conceal = dictation && !practice.solved;
    text.textContent = conceal ? "听音写粤拼" : item.text;
    text.lang = conceal ? "zh-Hans" : "yue-Hant";
    input.readOnly = Boolean(practice.solved);
    help.textContent = practice.solved ? "再按 Enter，换下一道例题。" : "可省略空格和标点，按 Enter 检查。";
    feedback(practice.solved ? "打对了！" : "", Boolean(practice.solved));
    updateAssistance();
  }

  function updateAssistance() {
    hint.disabled = Boolean(practice.solved);
    hintText.hidden = !practice.hintOpen || practice.solved;
    hint.setAttribute("aria-expanded", String(!hintText.hidden));
    hint.textContent = hintText.hidden ? "提示" : "收起提示";
    reveal.hidden = !canRevealAnswer(practice);
    guide.hidden = !practice.answerRevealed || practice.solved;
    shownAnswer.textContent = guide.hidden ? "" : item.answer;
    input.setAttribute("aria-describedby", guide.hidden ? "lab-help feedback" : "lab-answer-guide feedback");
    submit.textContent = practice.solved ? "下一道例题" : guide.hidden ? "检查答案" : "检查重打";
  }

  if (!dictation) {
    customText.value = practice.custom?.text ?? "";
  }
  showAnswerState();
  app.querySelectorAll("[data-lab-mode]").forEach(button => {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      const mode = button.dataset.labMode;
      typingLab({ ...practice, mode }, "#lab-answer", { startAudio: true });
      saveView();
    });
  });
  document.querySelector("#lab-play").addEventListener("click", () => playPronunciation(item.text));
  document.querySelector("#lab-next").addEventListener("click", nextExample);
  hint.addEventListener("click", () => {
    practice.hintUsed = true;
    practice.hintOpen = !practice.hintOpen;
    updateAssistance();
    saveView();
  });
  reveal.addEventListener("click", () => {
    if (!canRevealAnswer(practice)) return;
    practice.answerRevealed = true;
    practice.draft = input.value = "";
    if (!dictation) text.textContent = item.text;
    updateAssistance();
    feedback("请亲手把答案打一遍。");
    input.focus();
    saveView();
  });
  input.addEventListener("input", () => {
    practice.draft = input.value;
    if (!dictation) text.textContent = item.text;
    feedback("");
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (practice.solved) {
      nextExample();
      return;
    }
    practice.draft = input.value;
    const answer = compact(input.value, true);
    if (!/^[a-z]+$/.test(answer)) {
      feedback("请输入英文字母。音节之间可以加空格。");
    } else if (compact(item.answer) === answer) {
      practice.solved = true;
      showAnswerState();
      playPronunciation(item.text);
    } else {
      if (!practice.answerRevealed) practice.wrongAttempts = (practice.wrongAttempts ?? 0) + 1;
      showLabMistakes(item, input.value, dictation ? undefined : text);
      updateAssistance();
    }
    input.focus();
    saveView();
  });
  form.addEventListener("reset", event => {
    event.preventDefault();
    practice.solved = false;
    practice.hintOpen = practice.hintUsed = practice.answerRevealed = false;
    practice.wrongAttempts = 0;
    showAnswerState();
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
    if (dictation) playPronunciation(item.text);
  });
  document.querySelector("#lab-custom-form").addEventListener("submit", event => {
    event.preventDefault();
    const sentence = customText.value.trim();
    const syllables = customAnswer.value.toLowerCase().trim().split(/\s+/);
    const error = document.querySelector("#lab-custom-error");
    const characters = sentence.match(/\p{Script=Han}/gu);
    if (!characters || /[^\p{Script=Han}\p{P}\s]/u.test(sentence)) {
      error.textContent = "请填写由汉字和标点组成的粤语句子。";
      customText.focus();
    } else if (characters.length !== syllables.length || !syllables.every(syllable => /^[a-z]+$/.test(syllable))) {
      error.textContent = "请为每个汉字填写一个粤拼音节，用空格分开，只输入英文字母。";
      customAnswer.focus();
    } else {
      typingLab({ exampleIndex: practice.exampleIndex, mode: practice.mode, draft: "", custom: { text: sentence, answer: syllables.join(" ") } }, "#lab-answer", { startAudio: true });
      saveView();
    }
  });
  if (startAudio && dictation && !practice.solved) playPronunciation(item.text);
}

function showLabMistakes(item, input, text) {
  const mistakes = spellingMistakes(input, item.answer);
  if (!text) {
    feedback(`请检查第 ${mistakes.map(index => index + 1).join("、")} 个音节，可以点「重听」。`);
    return;
  }
  const wrong = new Set(mistakes);
  let index = 0;
  text.replaceChildren(...Array.from(item.text, character => {
    if (!/\p{Script=Han}/u.test(character) || !wrong.has(index++)) return character;
    const mark = document.createElement("mark");
    mark.textContent = character;
    return mark;
  }));
  feedback(`请检查「${mistakeCharacters(item, mistakes).join("、")}」的粤拼。`);
}
