
export function fieldError(error, field) {
  return error?.field === field ? error.message : null;
}


export function generalError(error, knownFields = []) {
  if (!error) return null;
  return knownFields.includes(error.field) ? null : error;
}
