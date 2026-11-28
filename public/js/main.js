import * as api from './api.js';
import * as ui from './ui.js';
import { fillForm, readForm, findEmptyRequired, errorToFieldName } from './form.js';

const form = document.getElementById('book-form');
const cancelButton = document.getElementById('cancel-button');

let editing = null;

async function withSpinner(action) {
  ui.showSpinner();
  try {
    return await action();
  } finally {
    ui.hideSpinner();
  }
}

function showError(error) {
  if (!error.status) {
    ui.showMessage('Nepavyko prisijungti prie serverio. Patikrinkite, ar serveris veikia.', 'error');
    return;
  }
  const details = error.errors.map(e => `${errorToFieldName(e) || 'knyga'}: ${e.message}`);
  ui.markFieldErrors(form, error.errors.map(errorToFieldName));
  ui.showMessage(`Klaida (${error.status}): ${error.message}`, 'error', details);
}

async function loadBooks() {
  try {
    const sections = await withSpinner(() => api.getSections());
    ui.renderSections(sections, { onEdit: startEdit, onDelete: removeBook });
    ui.fillSectionSelect(form.elements.section, sections);
  } catch (error) {
    showError(error);
  }
}

function resetForm() {
  editing = null;
  form.reset();
  ui.clearFieldErrors(form);
  ui.setEditMode(form, false);
}

function startEdit(book, sectionCode) {
  editing = book;
  ui.clearFieldErrors(form);
  ui.clearMessage();
  fillForm(form, sectionCode, book);
  ui.setEditMode(form, true);
  form.scrollIntoView({ behavior: 'smooth' });
}

async function removeBook(book) {
  if (!confirm(`Ar tikrai ištrinti knygą „${book.title}“?`)) return;
  try {
    await withSpinner(() => api.deleteBook(book.id));
    if (editing && editing.id === book.id) resetForm();
    ui.showMessage('Knyga ištrinta.', 'success');
    await loadBooks();
  } catch (error) {
    showError(error);
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  ui.clearFieldErrors(form);

  const empty = findEmptyRequired(form);
  if (empty.length > 0) {
    ui.markFieldErrors(form, empty);
    ui.showMessage('Užpildykite visus privalomus laukus (*).', 'error');
    return;
  }

  const book = readForm(form, editing || {});
  try {
    if (editing) {
      await withSpinner(() => api.updateBook(editing.id, book));
      ui.showMessage('Knyga atnaujinta.', 'success');
    } else {
      await withSpinner(() => api.createBook(form.elements.section.value, book));
      ui.showMessage('Knyga pridėta.', 'success');
    }
    resetForm();
    await loadBooks();
  } catch (error) {
    showError(error);
  }
});

cancelButton.addEventListener('click', () => {
  resetForm();
  ui.clearMessage();
});

loadBooks();
