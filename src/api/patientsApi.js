import { apiRequest } from './client';

export function normalizePatientPayload(formValues) {
  const parsedUserId =
    formValues.userId === '' || formValues.userId === null || formValues.userId === undefined
      ? null
      : Number(formValues.userId);

  return {
    userId: Number.isNaN(parsedUserId) ? null : parsedUserId,
    name: formValues.name.trim(),
    dob: formValues.dob,
    gender: formValues.gender,
    phone: formValues.phone.trim(),
    bloodGroup: formValues.bloodGroup,
  };
}

export function getPatients() {
  return apiRequest('/api/patients');
}

export function getPatientById(id) {
  return apiRequest(`/api/patients/${id}`);
}

export function createPatient(formValues) {
  return apiRequest('/api/patients', {
    method: 'POST',
    body: normalizePatientPayload(formValues),
  });
}

export function updatePatient(id, formValues) {
  return apiRequest(`/api/patients/${id}`, {
    method: 'PUT',
    body: normalizePatientPayload(formValues),
  });
}

export function deletePatient(id) {
  return apiRequest(`/api/patients/${id}`, {
    method: 'DELETE',
  });
}