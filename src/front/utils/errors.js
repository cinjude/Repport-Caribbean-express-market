// errors.js — show an API error under the RIGHT input.
//
// The backend sends { msg, field }. If the error is about "card_total",
// fieldError(error, "card_total") returns the message, otherwise null.
export function fieldError(error, field) {
  return error?.field === field ? error.message : null;
}

// For errors that are not about one specific input.
export function generalError(error, knownFields = []) {
  if (!error) return null;
  return knownFields.includes(error.field) ? null : error;
}
