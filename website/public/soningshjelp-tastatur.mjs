// Native input remains available. Key presses change only this field in this tab.
export function keyboard(input, index, label) {
  const t = (...strings) => strings[index];
  const box = document.createElement('div');
  box.className='keys';
  box.setAttribute('role','group');
  box.setAttribute('aria-label',label);
  const rows=document.createElement('div');
  rows.className='key-grid';
  const tools=document.createElement('div');
  tools.className='key-tools';
  box.append(rows,tools);
  let uppercase=true, digits=false;
  function key(parent,text,click) {
    const b=document.createElement('button');
    b.type='button'; b.textContent=text;
    b.addEventListener('click',click);parent.append(b);
    return b;
  }
  function insert(text) {
    if(text && input.value.length-(input.selectionEnd-input.selectionStart)>=input.maxLength) return;
    const end=input.selectionEnd;
    const start=(!text && input.selectionStart===end)?Math.max(0,end-1):input.selectionStart;
    input.setRangeText(text,start,end,'end');
    input.dispatchEvent(new Event('input',{bubbles:true}));
    uppercase=/^$|[ '-]$/u.test(input.value.slice(0,input.selectionStart));
    showCase();
  }
  function showCase(){
    if(!digits) for(const b of rows.children) b.textContent=uppercase?b.textContent.toUpperCase():b.textContent.toLowerCase();
    shift.setAttribute('aria-pressed',String(uppercase));
    shift.hidden=digits;
  }
  function keys(){
    rows.replaceChildren();
    for(const ch of digits?'1234567890.,/':'QWERTYUIOPÅASDFGHJKLØÆZXCVBNMÉ-\''){
      const b=key(rows,ch,()=>insert(b.textContent));
    }
    showCase();
  }
  const shift=key(tools,'⇧',()=>{uppercase=!uppercase;showCase();});
  shift.setAttribute('aria-label',t('Store bokstaver','Uppercase','大写'));
  const toggle=key(tools,'123',()=>{digits=!digits;toggle.textContent=digits?'ABC':'123';keys();});
  key(tools,t('Mellomrom','Space','空格'),()=>insert(' '));
  key(tools,'⌫',()=>insert('')).setAttribute('aria-label',t('Slett tegn','Backspace','退格'));
  key(tools,t('Ferdig','Done','完成'),()=>{box.hidden=true;open.hidden=false;open.focus();}).className='primary';
  const open=key(box,t('Vis tastatur','Show keyboard','显示键盘'),()=>{box.hidden=false;open.hidden=true;});
  const wrapper=document.createElement('div');
  wrapper.append(open,box);box.hidden=true;
  keys();
  return wrapper;
}
