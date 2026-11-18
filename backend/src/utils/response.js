// Standardized API response formatters

export function sendSuccess(reply, data, statusCode = 200) {
  return reply.code(statusCode).send({
    success: true,
    data,
  });
}

export function sendPaginated(reply, data, pagination, statusCode = 200) {
  return reply.code(statusCode).send({
    success: true,
    data,
    pagination,
  });
}

export function sendError(reply, message, statusCode = 500, code = 'INTERNAL_SERVER_ERROR', details = null) {
  const response = {
    success: false,
    error: {
      message,
      code,
      statusCode,
    },
  };
  if (details) {
    response.error.details = details;
  }
  return reply.code(statusCode).send(response);
}

export function sendNotFound(reply, message = 'Resource not found', code = 'NOT_FOUND') {
  return sendError(reply, message, 404, code);
}

export function sendBadRequest(reply, message = 'Bad request', code = 'BAD_REQUEST', details = null) {
  return sendError(reply, message, 400, code, details);
}
