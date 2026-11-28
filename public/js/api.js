async function request(url, method = 'GET', body) {
  const options = { method, headers: { Accept: 'application/json' } };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const error = new Error(data.error || `HTTP ${response.status}`);
    error.status = response.status;
    error.errors = data.errors || [];
    throw error;
  }

  return response.status === 204 ? null : response.json();
}

export function getSections() {
  return request('/api/sections');
}

export function createBook(sectionCode, book) {
  return request(`/api/sections/${encodeURIComponent(sectionCode)}/books`, 'POST', book);
}

export function updateBook(id, book) {
  return request(`/api/books/${encodeURIComponent(id)}`, 'PUT', book);
}

export function deleteBook(id) {
  return request(`/api/books/${encodeURIComponent(id)}`, 'DELETE');
}
