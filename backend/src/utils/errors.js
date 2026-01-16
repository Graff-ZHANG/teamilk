function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function unauthorized(message) {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
}

function notFound(message) {
  const error = new Error(message);
  error.statusCode = 404;
  return error;
}

function tooManyRequests(message) {
  const error = new Error(message);
  error.statusCode = 429;
  return error;
}

function serverError(message) {
  const error = new Error(message);
  error.statusCode = 500;
  return error;
}

module.exports = {
  badRequest,
  unauthorized,
  notFound,
  tooManyRequests,
  serverError
};
