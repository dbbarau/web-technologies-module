const nav = document.getElementById('section-nav');
const list = document.getElementById('book-list');
const message = document.getElementById('message');
const spinner = document.getElementById('spinner');
const formTitle = document.getElementById('form-title');
const submitButton = document.getElementById('submit-button');
const cancelButton = document.getElementById('cancel-button');

let pending = 0;

function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}

export function showSpinner() {
  pending++;
  spinner.hidden = false;
}

export function hideSpinner() {
  pending = Math.max(0, pending - 1);
  if (pending === 0) spinner.hidden = true;
}

function renderBook(book, sectionCode, handlers) {
  const article = element('article');
  article.dataset.inStock = String(book.inStock);

  const person = book.author || book.editor;
  const name = `${person.firstName} ${person.lastName}${book.editor ? ' (sudarytojas)' : ''}`;
  const discount = book.price.discountPercent ? ` (nuolaida ${book.price.discountPercent} %)` : '';

  const editButton = element('button', 'Redaguoti');
  editButton.type = 'button';
  editButton.addEventListener('click', () => handlers.onEdit(book, sectionCode));

  const deleteButton = element('button', 'Ištrinti');
  deleteButton.type = 'button';
  deleteButton.addEventListener('click', () => handlers.onDelete(book));

  article.append(
    element('h3', book.title),
    element('p', name),
    element('p', `${book.publicationYear} · ${book.genre} · ${book.pageCount} psl.`),
    element('p', `${book.price.amount.toFixed(2)} ${book.price.currency}${discount}`),
    element('p', book.inStock ? 'Yra sandėlyje' : 'Nėra sandėlyje'),
    editButton,
    ' ',
    deleteButton
  );
  return article;
}

export function renderSections(sections, handlers) {
  nav.replaceChildren(...sections.map(section => {
    const link = element('a', section.title);
    link.href = `#${section.code}`;
    return link;
  }));

  list.replaceChildren(...sections.map(section => {
    const el = element('section');
    el.id = section.code;
    el.append(element('h2', `${section.title} (${section.books.length})`));

    if (section.books.length === 0) {
      el.append(element('p', 'Šiame skyriuje knygų nėra.', 'empty'));
    } else {
      const books = element('div', undefined, 'books');
      books.append(...section.books.map(book => renderBook(book, section.code, handlers)));
      el.append(books);
    }
    return el;
  }));
}

export function fillSectionSelect(select, sections) {
  const current = select.value;
  select.replaceChildren(...sections.map(section => {
    const option = element('option', section.title);
    option.value = section.code;
    return option;
  }));
  if (current) select.value = current;
}

export function showMessage(text, type, details = []) {
  message.className = type;
  message.replaceChildren(element('p', text));
  if (details.length > 0) {
    const ul = element('ul');
    ul.append(...details.map(detail => element('li', detail)));
    message.append(ul);
  }
  message.hidden = false;
  if (type === 'error') message.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

export function clearMessage() {
  message.hidden = true;
  message.replaceChildren();
}

export function markFieldErrors(form, names) {
  for (const name of names) {
    const field = form.elements[name];
    if (field) field.classList.add('field-error');
  }
}

export function clearFieldErrors(form) {
  for (const field of form.querySelectorAll('.field-error')) field.classList.remove('field-error');
}

export function setEditMode(form, editing) {
  formTitle.textContent = editing ? 'Redaguoti knygą' : 'Nauja knyga';
  submitButton.textContent = editing ? 'Išsaugoti' : 'Pridėti';
  cancelButton.hidden = !editing;
  form.elements.section.disabled = editing;
}
