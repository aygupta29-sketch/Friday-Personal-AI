const $ = (id) => document.getElementById(id);
const STORAGE = {memory:"friday_memory_v1", reminders:"friday_reminders_v1", chat:"friday_chat_v1"};
let memories = read(STORAGE.memory, []);
let reminders = read(STORAGE.reminders, []);
let recognition = null;
let listening = false;

function read(key, fallback){ try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback} }
function save(key, value){ localStorage.setItem(key, JSON.stringify(value)); }
function toast(message){ const el=$("toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2400); }
function addMessage(text, who="friday", speak=false){
  const wrap=document.createElement("article"); wrap.className=`message ${who}`;
  const avatar=document.createElement("div"); avatar.className="avatar"; avatar.textContent=who==="friday"?"F":"Y";
  const bubble=document.createElement("div"); bubble.className="bubble";
  const label=document.createElement("b"); label.textContent=who==="friday"?"FRIDAY":"YOU";
  const p=document.createElement("p"); p.textContent=text;
  bubble.append(label,p); wrap.append(avatar,bubble); $("messages").append(wrap); $("messages").scrollTop=$("messages").scrollHeight;
  const history=read(STORAGE.chat,[]); history.push({text,who}); save(STORAGE.chat,history.slice(-60));
  if(speak) speakText(text);
}
function speakText(text){
  if(!("speechSynthesis" in window)){toast("Speech output isn't supported in this browser.");return;}
  speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text); utterance.lang="en-IN"; utterance.rate=1; utterance.pitch=1.08;
  const voices=speechSynthesis.getVoices();
  const female=voices.find(v=>/female|zira|samantha|google.*english.*india|heera/i.test(v.name));
  const english=voices.find(v=>/^en/i.test(v.lang));
  if(female||english) utterance.voice=female||english;
  speechSynthesis.speak(utterance);
}
function replyFor(input){
  const s=input.toLowerCase();
  if(/\b(hello|hi|hey|good morning|good evening)\b/.test(s)) return "Hello. It's good to hear from you. What would you like to focus on today?";
  if(/\b(plan|schedule|today|routine)\b/.test(s)) return "Let's keep it manageable: choose one important task, one small personal task, and a proper break. Tell me your priorities and I can help arrange them.";
  if(/\b(focus|study|work|procrastinat|letharg)\b/.test(s)) return "Let's make the first step very small. Pick one task, set a 20-minute timer on your phone, and begin with just the first page or problem. You can reassess after that.";
  if(/\b(sad|stress|stressed|overwhelm|lonely|tired|bad day)\b/.test(s)) return "That sounds like a lot to carry. You don't have to solve everything at once. Would it help to talk through what happened, or would you prefer a simple next step?";
  if(/\b(remember|memory|notes)\b/.test(s)) return memories.length ? "Here are the notes saved on this device: "+memories.map(x=>x.text).join("; ")+". You can edit or remove them in the memory panel." : "I don't have any saved notes yet. Add something in the Things to remember panel.";
  if(/\b(science|technology|biotech|robot|ai)\b/.test(s)) return "That's an interesting area. I can help break a topic into fundamentals, explain how it works, and suggest a learning path. Which part are you curious about?";
  if(/\b(thank you|thanks)\b/.test(s)) return "You're welcome. Happy to help.";
  return "I'm currently using my built-in local mode, so my replies are limited. I can still help you plan, reflect, save notes and manage reminders. Connect an AI backend to enable open-ended conversations.";
}
function handlePrompt(text){
  const clean=text.trim(); if(!clean)return;
  addMessage(clean,"user");
  const answer=replyFor(clean);
  setTimeout(()=>addMessage(answer,"friday",true),250);
}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();handlePrompt($("messageInput").value);$("messageInput").value="";});
document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>handlePrompt(b.dataset.prompt)));
$("clearChat").addEventListener("click",()=>{localStorage.removeItem(STORAGE.chat);$("messages").innerHTML="";addMessage("Conversation cleared. What shall we work on next?");});
function renderMemories(){
  const ul=$("memoryList");ul.innerHTML="";
  if(!memories.length){ul.innerHTML='<li class="empty">No notes saved yet.</li>';return;}
  memories.forEach((item,i)=>{const li=document.createElement("li");const span=document.createElement("span");span.textContent=item.text;const btn=document.createElement("button");btn.className="remove";btn.textContent="×";btn.setAttribute("aria-label","Remove note");btn.onclick=()=>{memories.splice(i,1);save(STORAGE.memory,memories);renderMemories();};li.append(span,btn);ul.append(li);});
}
$("memoryForm").addEventListener("submit",e=>{e.preventDefault();const text=$("memoryInput").value.trim();if(!text)return;memories.push({text,created:Date.now()});save(STORAGE.memory,memories);$("memoryInput").value="";renderMemories();toast("Saved on this device.");});
function renderReminders(){
  const ul=$("reminderList");ul.innerHTML="";
  if(!reminders.length){ul.innerHTML='<li class="empty">No reminders yet.</li>';return;}
  reminders.sort((a,b)=>a.at-b.at).forEach((r,i)=>{const li=document.createElement("li");const span=document.createElement("span");span.textContent=`${r.text} · ${new Date(r.at).toLocaleString()}`;const btn=document.createElement("button");btn.className="remove";btn.textContent="×";btn.setAttribute("aria-label","Remove reminder");btn.onclick=()=>{reminders=reminders.filter(x=>x.id!==r.id);save(STORAGE.reminders,reminders);renderReminders();};li.append(span,btn);ul.append(li);});
}
$("reminderForm").addEventListener("submit",async e=>{
  e.preventDefault();const text=$("reminderText").value.trim();const at=new Date($("reminderTime").value).getTime();
  if(!text||!Number.isFinite(at)||at<=Date.now()){toast("Choose a future date and time.");return;}
  if("Notification" in window && Notification.permission==="default"){try{await Notification.requestPermission();}catch{}}
  reminders.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),text,at,fired:false});save(STORAGE.reminders,reminders);$("reminderText").value="";renderReminders();toast("Reminder added. Keep FRIDAY open for in-app checks.");
});
setInterval(()=>{
  const now=Date.now();let changed=false;
  reminders.forEach(r=>{if(!r.fired&&r.at<=now){r.fired=true;changed=true;addMessage("Reminder: "+r.text);if("Notification" in window&&Notification.permission==="granted")new Notification("FRIDAY reminder",{body:r.text});}});
  if(changed){save(STORAGE.reminders,reminders);renderReminders();}
},15000);
function setupRecognition(){
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const button = $("voiceButton");

  if (!button) {
    console.error("FRIDAY: voiceButton element was not found.");
    return;
  }

  if (!window.isSecureContext) {
    button.disabled = true;
    $("coreLabel").textContent = "SECURE CONNECTION NEEDED";
    $("statusText").textContent = "Open FRIDAY using its HTTPS GitHub Pages address.";
    return;
  }

  if (!SpeechRecognition) {
    button.disabled = true;
    $("coreLabel").textContent = "VOICE UNAVAILABLE";
    $("statusText").textContent = "This browser does not provide speech recognition. Try the latest Google Chrome on Android.";
    return;
  }

  try {
    recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = () => {
      listening = true;
      button.classList.add("listening");
      $("coreLabel").textContent = "LISTENING…";
      $("statusText").textContent = "I'm listening. Speak now.";
    };

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        handlePrompt(transcript);
      } else {
        toast("I couldn't understand that. Please try again.");
      }
    };

    recognition.onnomatch = () => {
      toast("I couldn't recognize those words. Please try again.");
    };

    recognition.onerror = (event) => {
      const messages = {
        "not-allowed": "Microphone or speech permission was denied. Check Chrome site permissions.",
        "service-not-allowed": "The speech service is blocked by the browser or device.",
        "no-speech": "I didn't hear speech. Please try speaking closer to your phone.",
        "audio-capture": "No microphone is available. Check your phone's microphone permission.",
        "network": "Speech recognition needs a working internet connection. Check your connection and retry.",
        "language-not-supported": "The selected speech language is not supported."
      };
      const message = messages[event.error] || `Speech recognition error: ${event.error}`;
      $("statusText").textContent = message;
      toast(message);
    };

    recognition.onend = () => {
      listening = false;
      button.classList.remove("listening");
      $("coreLabel").textContent = "TAP TO TALK";
      if (!$("statusText").textContent.includes("permission") &&
          !$("statusText").textContent.includes("internet") &&
          !$("statusText").textContent.includes("microphone") &&
          !$("statusText").textContent.includes("supported")) {
        $("statusText").textContent = "Ready when you are.";
      }
    };
  } catch (error) {
    recognition = null;
    button.disabled = true;
    $("coreLabel").textContent = "VOICE SETUP FAILED";
    $("statusText").textContent = `Voice setup failed: ${error.message || error}`;
    console.error("FRIDAY speech setup failed:", error);
  }
}

$("voiceButton").addEventListener("click", () => {
  if (!recognition) {
    toast("Voice recognition isn't available in this browser. Try Chrome on Android.");
    return;
  }
  try {
    if (listening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  } catch (error) {
    const message = error.name === "InvalidStateError"
      ? "Voice recognition is already starting. Please wait a moment."
      : `Couldn't start voice input: ${error.message || error}`;
    toast(message);
    console.error("FRIDAY voice button error:", error);
  }
});
setupRecognition();renderMemories();renderReminders();
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
if(navigator.onLine){$("connectionLabel").textContent="ONLINE • LOCAL AI";}else{$("connectionLabel").textContent="OFFLINE • LOCAL AI";}
window.addEventListener("online",()=>{$("connectionLabel").textContent="ONLINE • LOCAL AI";});
window.addEventListener("offline",()=>{$("connectionLabel").textContent="OFFLINE • LOCAL AI";});
