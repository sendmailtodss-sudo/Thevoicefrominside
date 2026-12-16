const en = document.documentElement.lang === 'en';
const text = (no, english) => en ? english : no;
const byId = id => document.getElementById(id);
const start = byId('start');
const end = byId('end');
const taskName = byId('task-name');
const taskDate = byId('task-date');
const form = byId('task-form');
const save = byId('save-task');
const cancel = byId('cancel-edit');
const tasks = [];
let editing = null;
let nextId = 1;

const dateFormat = new Intl.DateTimeFormat(en ? 'en-GB' : 'nb-NO', {
  dateStyle: 'long', timeZone: 'UTC',
});
function readableDate(value) {
  return value ? dateFormat.format(new Date(value + 'T00:00:00Z')) : text('Uten dato', 'No date');
}
function element(tag, content = '') {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
}
function announce(message) {
  byId('planner-status').textContent = message;
}
function action(label, task, fn) {
  const button = element('button', label);
  button.type = 'button';
  button.setAttribute('aria-label', label + ' · ' + task.name);
  button.addEventListener('click', fn);
  return button;
}
function periodValid() {
  const valid = !start.value || !end.value || start.valueAsNumber <= end.valueAsNumber;
  const message = valid ? '' : text('Sluttdatoen må være samme dag som startdatoen eller senere.', 'The end date must be on or after the start date.');
  end.setCustomValidity(message);
  end.setAttribute('aria-invalid', String(!valid));
  byId('period-error').textContent = message;
  return valid;
}
function sortedTasks(items = tasks) {
  return [...items].sort((a, b) => {
    if (!a.date || !b.date) return Number(!a.date) - Number(!b.date) || a.id - b.id;
    return a.date.localeCompare(b.date) || a.id - b.id;
  });
}
function updateCount() {
  const done = tasks.filter(item => item.done).length;
  byId('task-count').textContent = tasks.length
    ? text(done + ' av ' + tasks.length + ' fullført.', done + ' of ' + tasks.length + ' completed.')
    : text('Du kan legge til første oppgave nedenfor.', 'Add your first task below.');
}
function finishEdit() {
  editing = null;
  form.reset();
  taskName.setCustomValidity('');
  save.textContent = text('Legg til oppgave', 'Add task');
  cancel.hidden = true;
}
function startEdit(task) {
  editing = task.id;
  taskName.value = task.name;
  taskDate.value = task.date;
  taskName.setCustomValidity('');
  save.textContent = text('Lagre endring', 'Save change');
  cancel.hidden = false;
  taskName.focus();
}
function renderTasks() {
  const list = byId('tasks');
  list.replaceChildren();
  for (const task of sortedTasks()) {
    const row = element('li');
    const choice = element('label');
    const check = element('input');
    check.type = 'checkbox';
    check.checked = task.done;
    const copy = element('span');
    copy.append(element('strong', task.name), element('small', readableDate(task.date)));
    choice.append(check, copy);
    check.addEventListener('change', () => {
      task.done = check.checked;
      updateCount();
    });
    const actions = element('div');
    actions.className = 'planner-actions';
    actions.append(action(text('Rediger', 'Edit'), task, () => startEdit(task)),
      action(text('Fjern', 'Remove'), task, () => {
        tasks.splice(tasks.findIndex(item => item.id === task.id), 1);
        if (editing === task.id) finishEdit();
        renderTasks();
        taskName.focus();
        announce(text('Oppgaven ble fjernet.', 'Task removed.'));
      }));
    row.append(choice, actions);
    list.append(row);
  }
  updateCount();
}
function saveTask() {
  const name = taskName.value.trim();
  taskName.setCustomValidity(name ? '' : text('Skriv en kort oppgave.', 'Enter a short task.'));
  if (!form.reportValidity()) return false;
  const current = tasks.find(task => task.id === editing);
  if (current) Object.assign(current, {name, date:taskDate.value});
  else tasks.push({id:nextId++, name, date:taskDate.value, done:false});
  announce(current ? text('Endringen er lagret i denne fanen.', 'Change saved in this tab.')
    : text('Oppgaven er lagt til.', 'Task added.'));
  finishEdit();
  renderTasks();
  taskName.focus();
  return true;
}
function preparePrint() {
  const page = byId('printout');
  const heading = element('h1', document.querySelector('h1').textContent);
  if (!periodValid()) {
    page.replaceChildren(heading, element('p', byId('period-error').textContent));
    return;
  }
  const period = element('p');
  const label = (field, name) => name + ' · ' + (field.value ? readableDate(field.value) : '____________');
  period.append(label(start, text('Startdato', 'Start date')), element('br'), label(end, text('Oppgitt sluttdato', 'Confirmed end date')));
  const list = element('ul');
  // The browser's own Print command can run while the visitor is writing a task.
  const printable = tasks.filter(task => task.id !== editing || !taskName.value.trim());
  if (taskName.value.trim()) {
    const current = tasks.find(task => task.id === editing);
    printable.push({id:current?.id ?? nextId, name:taskName.value.trim(), date:taskDate.value, done:current?.done ?? false});
  }
  for (const task of sortedTasks(printable)) {
    const state = task.done ? text('Fullført', 'Completed') : text('Åpen', 'Open');
    list.append(element('li', readableDate(task.date) + ' · ' + task.name + ' (' + state + ')'));
  }
  if (!printable.length) list.append(element('li', '________________________________________'));
  page.replaceChildren(heading, period, element('h2', text('Mine oppgaver', 'My tasks')), list);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  saveTask();
});
taskName.addEventListener('input', () => taskName.setCustomValidity(''));
cancel.addEventListener('click', () => {
  finishEdit();
  taskName.focus();
});
start.addEventListener('input', periodValid);
end.addEventListener('input', periodValid);
byId('print-plan').addEventListener('click', () => {
  if (!periodValid()) {
    end.reportValidity();
    return;
  }
  if ((taskName.value || taskDate.value || editing !== null) && !saveTask()) return;
  preparePrint();
  window.print();
});
window.addEventListener('beforeprint', preparePrint);
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    start.value = '';
    end.value = '';
    tasks.length = 0;
    finishEdit();
    periodValid();
    renderTasks();
    byId('printout').replaceChildren();
    announce('');
  }
});
renderTasks();
