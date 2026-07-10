(function () {
  'use strict';
  const envelope = document.getElementById('envelope');
  const seal = document.getElementById('seal');
  const letter = document.getElementById('letter');
  const talk = document.getElementById('talk');
  const thread = document.getElementById('thread');
  const msgInput = document.getElementById('msgInput');
  const sendBtn = document.getElementById('sendBtn');
  const btnMine = document.getElementById('btnMine');
  const btnHers = document.getElementById('btnHers');
  const statusLine = document.getElementById('statusLine');

  let currentWho = 'mine';
  const STORAGE_KEY = 'letter-thread-v1';

  seal.addEventListener('click', () => {
    envelope.classList.add('open');
    setTimeout(() => {
      letter.classList.add('show');
      setTimeout(() => talk.classList.add('show'), 300);
    }, 500);
  });

  btnMine.addEventListener('click', () => setWho('mine'));
  btnHers.addEventListener('click', () => setWho('hers'));
  function setWho(who){
    currentWho = who;
    btnMine.classList.toggle('active', who==='mine');
    btnHers.classList.toggle('active', who==='hers');
  }

  msgInput.addEventListener('input', () => {
    sendBtn.disabled = msgInput.value.trim().length === 0;
  });

  function renderThread(messages){
    thread.innerHTML = '';
    if(!messages || messages.length === 0){
      thread.innerHTML = '<div class="empty-thread">No messages yet. Say something.</div>';
      return;
    }
    messages.forEach(m => {
      const div = document.createElement('div');
      div.className = 'msg ' + (m.who === 'hers' ? 'hers' : 'mine');
      const who = document.createElement('span');
      who.className = 'who';
      who.textContent = m.who === 'hers' ? 'her' : 'you';
      div.appendChild(who);
      const body = document.createElement('div');
      body.textContent = m.text;
      div.appendChild(body);
      thread.appendChild(div);
    });
    thread.scrollTop = thread.scrollHeight;
  }

  async function loadThread(){
    try{
      const result = await window.storage.get(STORAGE_KEY, true);
      const messages = result ? JSON.parse(result.value) : [];
      renderThread(messages);
      return messages;
    }catch(e){
      renderThread([]);
      return [];
    }
  }

  async function saveThread(messages){
    try{
      await window.storage.set(STORAGE_KEY, JSON.stringify(messages), true);
    }catch(e){
      statusLine.textContent = 'could not save just now — try again';
    }
  }

  sendBtn.addEventListener('click', async () => {
    const text = msgInput.value.trim();
    if(!text) return;
    sendBtn.disabled = true;
    const messages = await loadThread();
    messages.push({ who: currentWho, text, ts: Date.now() });
    await saveThread(messages);
    renderThread(messages);
    msgInput.value = '';
    statusLine.textContent = 'saved · visible to anyone with this link';
  });

  loadThread();
  statusLine.textContent = 'visible to anyone with this link';
})();