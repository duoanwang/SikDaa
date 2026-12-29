"use strict";

const chatAudio = new Audio();
const chatAudioQueue = [];
let chatAudioPlaying = false;
let chatAudioRun = 0;
let chatAudioNotice = "";

function updateChatAudioStatus() {
  pronunciationStatus(chatAudioPlaying ? "正在播放粤语录音…" : chatAudioNotice);
}

function queueChatAudio(...messages) {
  for (const { text, speaker } of messages) {
    const recording = chatRecordings[speaker][text];
    if (recording) chatAudioQueue.push(recording);
    else chatAudioNotice = "没有找到这条消息的粤语录音。";
  }
  if (!chatAudioPlaying) playNextChatRecording();
}

function playNextChatRecording() {
  const recording = chatAudioQueue.shift();
  const run = ++chatAudioRun;
  chatAudioPlaying = Boolean(recording);
  updateChatAudioStatus();
  if (!recording) return;

  const failed = () => {
    if (run !== chatAudioRun) return;
    chatAudioNotice = "粤语录音暂时无法播放，请点「重听」再试。";
    playNextChatRecording();
  };
  chatAudio.onended = () => {
    if (run === chatAudioRun && chatAudio.ended) playNextChatRecording();
  };
  chatAudio.onerror = () => {
    if (chatAudio.error) failed();
  };
  chatAudio.src = `assets/chat-audio/${recording}`;
  chatAudio.play().catch(failed);
}

function stopChatAudio() {
  ++chatAudioRun;
  chatAudioQueue.length = 0;
  chatAudio.onended = null;
  chatAudio.onerror = null;
  if (chatAudioPlaying) chatAudio.pause();
  chatAudioPlaying = false;
  chatAudioNotice = "";
}

function replayChatAudio(text, speaker) {
  stopChatAudio();
  queueChatAudio({ text, speaker });
}
