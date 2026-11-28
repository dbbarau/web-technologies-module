import { Router } from 'express';
import { validateBook, sendValidationError } from '../lib/validation.js';
import { getSections, findSection, findBook, nextId, save } from '../lib/store.js';

function getAllSections(req, res) {
  res.json(getSections());
}

async function createBook(req, res) {
  const section = findSection(req.params.code);
  if (!section) {
    return res.status(404).json({ error: `Section ${req.params.code} not found` });
  }

  if (!validateBook(req.body)) {
    return sendValidationError(res, validateBook);
  }

  // The server assigns the id; any id in the body is ignored.
  const { id: _ignoredId, ...fields } = req.body;
  const book = { id: nextId(), ...fields };

  section.books.push(book);
  await save();
  res.status(201).json(book);
}

function getAllBooks(req, res) {
  res.json(getSections().flatMap(section => section.books));
}

function getBook(req, res) {
  const found = findBook(req.params.id);
  if (!found) {
    return res.status(404).json({ error: `Book ${req.params.id} not found` });
  }
  res.json(found.book);
}

async function updateBook(req, res) {
  const found = findBook(req.params.id);
  if (!found) {
    return res.status(404).json({ error: `Book ${req.params.id} not found` });
  }

  if (!validateBook(req.body)) {
    return sendValidationError(res, validateBook);
  }

  // The id always comes from the URL; any id in the body is ignored.
  const { id: _ignoredId, ...fields } = req.body;
  const book = { id: req.params.id, ...fields };

  found.section.books[found.index] = book;
  await save();
  res.json(book);
}

async function deleteBook(req, res) {
  const found = findBook(req.params.id);
  if (!found) {
    return res.status(404).json({ error: `Book ${req.params.id} not found` });
  }

  found.section.books.splice(found.index, 1);
  await save();
  res.status(204).end();
}

// Express 5 forwards rejected promises from async handlers to the error handler, so no try/catch is needed.
const router = Router();

router.get('/sections', getAllSections);
router.post('/sections/:code/books', createBook);

router.get('/books', getAllBooks);
router.get('/books/:id', getBook);
router.put('/books/:id', updateBook);
router.delete('/books/:id', deleteBook);

export default router;
