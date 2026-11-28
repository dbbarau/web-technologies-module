function field(form, name) {
  return form.elements[name];
}

export function fillForm(form, sectionCode, book) {
  const person = book.author || book.editor;
  field(form, 'section').value = sectionCode;
  field(form, 'title').value = book.title;
  field(form, 'language').value = book.language;
  field(form, 'genre').value = book.genre;
  field(form, 'publicationYear').value = book.publicationYear;
  field(form, 'pageCount').value = book.pageCount;
  field(form, 'isbn').value = book.isbn || '';
  field(form, 'price.amount').value = book.price.amount;
  field(form, 'price.currency').value = book.price.currency;
  field(form, 'person.role').value = book.author ? 'author' : 'editor';
  field(form, 'person.firstName').value = person.firstName;
  field(form, 'person.lastName').value = person.lastName;
  field(form, 'person.birthDate').value = person.birthDate || '';
  field(form, 'inStock').checked = book.inStock;
}

export function readForm(form, original = {}) {
  const { id, author, editor, ...book } = structuredClone(original);
  const value = name => field(form, name).value.trim();

  book.title = value('title');
  book.language = value('language');
  book.genre = value('genre');
  book.publicationYear = Number(value('publicationYear'));
  book.pageCount = Number(value('pageCount'));
  book.price = { ...book.price, amount: Number(value('price.amount')), currency: value('price.currency') };
  book.inStock = field(form, 'inStock').checked;

  if (value('isbn')) book.isbn = value('isbn');
  else delete book.isbn;

  const person = { ...(author || editor), firstName: value('person.firstName'), lastName: value('person.lastName') };
  if (value('person.birthDate')) person.birthDate = value('person.birthDate');
  else delete person.birthDate;
  book[value('person.role')] = person;

  return book;
}

export function findEmptyRequired(form) {
  return [...form.elements]
    .filter(element => element.required && !element.disabled && !element.value.trim())
    .map(element => element.name);
}

export function errorToFieldName(error) {
  const parts = error.instancePath.split('/').filter(Boolean);
  if (error.params && error.params.missingProperty) parts.push(error.params.missingProperty);
  if (parts[0] === 'author' || parts[0] === 'editor') parts[0] = 'person';
  return parts.join('.');
}
