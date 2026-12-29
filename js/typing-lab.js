"use strict";

function typingLab(practice = { exampleIndex: 0, draft: "" }, focus = "#lab-title") {
  if (!labExamples[practice.exampleIndex]) {
    practice = { ...practice, exampleIndex: 0, draft: practice.custom ? practice.draft : "" };
  }
  const item = practice.custom ?? labExamples[practice.exampleIndex];
  view = { name: "lab", practice };
  session = undefined;
  updateNav("lab");
  show(`<section class="workspace lab" aria-labelledby="lab-title">
    <div class="panel">
      <div class="panel-top">
        <h1 id="lab-title" tabindex="-1">打字实验室</h1>
      </div>
      <div class="prompt lab-prompt">
        <div class="prompt-heading">
          <h2 id="lab-text" lang="yue-Hant"></h2>
          <div class="lab-prompt-actions">
            <button type="button" class="secondary pronunciation" id="lab-next">换一道例题</button>
            <button type="button" class="secondary pronunciation" id="lab-play">听粤语发音</button>
          </div>
        </div>
        <p class="meta pronunciation-status" id="pronunciation-status" role="status"></p>
      </div>
      <form id="lab-practice">
        <label for="lab-answer">输入粤拼</label>
        <textarea id="lab-answer" rows="2" maxlength="640" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="lab-help feedback"></textarea>
        <p id="lab-help" class="meta">可省略空格和标点，按 Enter 检查。</p>
        <p id="feedback" class="feedback" role="status"></p>
        <div class="actions">
          <button type="reset" class="secondary">重练本题</button>
          <button type="submit" class="primary">检查答案</button>
        </div>
      </form>
      <details class="lab-details">
        <summary>参考粤拼</summary>
        <code id="lab-reference"></code>
      </details>
      <details class="lab-details" id="lab-custom">
        <summary>练自己的句子</summary>
        <form id="lab-custom-form">
          <label for="lab-custom-text">粤语句子</label>
          <input id="lab-custom-text" maxlength="80" required>
          <label for="lab-custom-answer">参考粤拼</label>
          <input id="lab-custom-answer" maxlength="640" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="lab-custom-help" required>
          <p id="lab-custom-help" class="meta">每个汉字填一个不带声调数字的音节，用空格分开。</p>
          <p id="lab-custom-error" class="feedback" role="status"></p>
          <div class="actions"><button type="submit" class="secondary">练这句话</button></div>
        </form>
      </details>
    </div>
  </section>`, focus);

  const text = document.querySelector("#lab-text");
  const input = document.querySelector("#lab-answer");
  const customText = document.querySelector("#lab-custom-text");
  const customAnswer = document.querySelector("#lab-custom-answer");
  text.textContent = item.text;
  input.value = practice.draft;
  document.querySelector("#lab-reference").textContent = item.answer;
  customText.value = practice.custom?.text ?? "";
  customAnswer.value = practice.custom?.answer ?? "";

  document.querySelector("#lab-play").addEventListener("click", () => playPronunciation(item.text));
  document.querySelector("#lab-next").addEventListener("click", () => {
    const exampleIndex = (practice.exampleIndex + 1) % labExamples.length;
    typingLab({ exampleIndex, draft: "" }, "#lab-answer");
  });
  input.addEventListener("input", () => {
    practice.draft = input.value;
    text.textContent = item.text;
    feedback("");
  });
  const form = document.querySelector("#lab-practice");
  form.addEventListener("submit", event => {
    event.preventDefault();
    checkLabAnswer(item, input, text);
  });
  form.addEventListener("reset", event => {
    event.preventDefault();
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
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
      typingLab({ exampleIndex: practice.exampleIndex, draft: "", custom: { text: sentence, answer: syllables.join(" ") } }, "#lab-answer");
      saveView();
    }
  });
}

function checkLabAnswer(item, input, text) {
  const answer = compact(input.value, true);
  text.textContent = item.text;
  if (!/^[a-z]+$/.test(answer)) {
    feedback("请输入英文字母。音节之间可以加空格。");
  } else if ([item.answer, ...(item.alternates ?? [])].some(candidate => compact(candidate) === answer)) {
    feedback("打对了！", true);
  } else {
    const wrong = new Set(spellingMistakes(input.value, item.answer));
    const characters = [];
    let index = 0;
    text.replaceChildren(...Array.from(item.text, character => {
      if (!/\p{Script=Han}/u.test(character) || !wrong.has(index++)) return character;
      const mark = document.createElement("mark");
      mark.textContent = character;
      characters.push(character);
      return mark;
    }));
    feedback(`请检查「${characters.join("、")}」的粤拼。`);
  }
  input.focus();
}
