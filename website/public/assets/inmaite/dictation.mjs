// Only an installed on-device language model may process case information.
export function addDictation(field, parent) {
  const en = document.documentElement.lang === 'en';
  const message = (norwegian, english) => en ? english : norwegian;
  const lang = en ? 'en-GB' : 'nb-NO';
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition || !('processLocally' in Recognition.prototype) || typeof Recognition.available !== 'function') return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'local-dictation';
  const idle = message('Dikter på denne enheten', 'Dictate on this device');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const recognizer = new Recognition();
  recognizer.lang = lang;
  recognizer.processLocally = true;
  recognizer.continuous = true;
  recognizer.interimResults = false;
  let active = false;

  function reset() {
    active = false;
    button.disabled = false;
    button.textContent = idle;
    button.setAttribute('aria-pressed', 'false');
  }
  reset();
  function stop() {
    if (active) recognizer.stop();
  }
  recognizer.onresult = event => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (!event.results[i].isFinal) continue;
      const words = event.results[i][0].transcript.trim();
      const text = [field.value.trimEnd(), words].filter(Boolean).join(' ');
      field.value = field.maxLength > 0 ? text.slice(0, field.maxLength) : text;
      field.dispatchEvent(new Event('input', {bubbles: true}));
    }
  };
  recognizer.onend = () => {
    reset();
    status.textContent = message('Dikteringen er avsluttet. Du kan rette teksten.', 'Dictation ended. You can edit the text.');
  };
  recognizer.onerror = () => {
    reset();
    status.textContent = message('Dikteringen ble avbrutt. Du kan fortsette å skrive.', 'Dictation was interrupted. You can continue typing.');
  };
  button.addEventListener('click', async () => {
    if (active) { stop(); return; }
    button.disabled = true;
    try {
      const availability = await Recognition.available({langs: [lang], processLocally: true});
      if (!field.isConnected || !field.getClientRects().length) { reset(); return; }
      if (availability !== 'available') {
        status.textContent = message('Lokal diktering er utilgjengelig for dette språket. Skriv eller lim inn tekst.',
          'Local dictation is unavailable for this language. Type or paste text instead.');
        reset();
        return;
      }
      recognizer.start();
      active = true;
      button.disabled = false;
      button.setAttribute('aria-pressed', 'true');
      button.textContent = message('Stopp diktering', 'Stop dictation');
      status.textContent = message('Lytter på denne enheten.', 'Listening on this device.');
    } catch {
      reset();
      status.textContent = message('Mikrofonen er utilgjengelig. Skriv eller lim inn tekst.', 'Microphone unavailable. Type or paste text.');
    }
  });
  window.addEventListener('pagehide', stop);
  const observer = new MutationObserver(() => {
    if (!field.isConnected) {
      observer.disconnect();
      window.removeEventListener('pagehide', stop);
      stop();
    } else if (field.closest('[hidden]')) {
      stop();
    }
  });
  observer.observe(parent.closest('#interview, #complaint') || parent, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']
  });
  parent.append(button, status);
}
