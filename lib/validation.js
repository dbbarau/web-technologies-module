import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import Ajv from 'ajv';

const require = createRequire(import.meta.url);
const draft06MetaSchema = require('ajv/dist/refs/json-schema-draft-06.json');

const SCHEMA_FILE = new URL('../schemas/bookstore.schema.json', import.meta.url);

const schema = JSON.parse(await readFile(SCHEMA_FILE, 'utf8'));


const ajv = new Ajv({ allErrors: true, strictTypes: false });

ajv.addMetaSchema(draft06MetaSchema);
ajv.addSchema(schema);

export const validateBookstore = ajv.getSchema(schema.$id);

export const validateBook = ajv.getSchema(`${schema.$id}#/definitions/book`);

export function sendValidationError(res, validator) {
  return res.status(400).json({
    error: 'Data does not match the schema',
    errors: validator.errors
  });
}
