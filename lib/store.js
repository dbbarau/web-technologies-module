import { readFile, writeFile } from 'node:fs/promises';
import { validateBookstore } from './validation.js';

const DATA_FILE = new URL('../data/bookstore.json', import.meta.url);

const data = JSON.parse(await readFile(DATA_FILE, 'utf8'));

if (!validateBookstore(data)) {
  console.error('data/bookstore.json does not match the schema:');
  console.error(JSON.stringify(validateBookstore.errors, null, 2));
  process.exit(1);
}

export async function save() {
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

export function getSections() {
  return data.bookstore.sections;
}

export function findSection(code) {
  return data.bookstore.sections.find(section => section.code === code);
}


export function findBook(id) {
  for (const section of data.bookstore.sections) {
    const index = section.books.findIndex(book => book.id === id);
    if (index !== -1) {
      return { section, index, book: section.books[index] };
    }
  }
  return null;
}

export function nextId() {
  let max = 0;
  for (const section of data.bookstore.sections) {
    for (const book of section.books) {
      const number = Number(book.id.slice(1));
      if (number > max) max = number;
    }
  }
  return 'b' + (max + 1);
}
