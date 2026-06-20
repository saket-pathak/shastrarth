import { request } from './api';

export async function getDebates() {
  return request('/debates');
}

export async function getDebate(id) {
  return request(`/debates/${id}`);
}

export async function createDebate(title, description) {
  return request('/debates', {
    method: 'POST',
    body: JSON.stringify({ title, description }),
  });
}

export async function generateAIArgument(topic, stance) {
  return request('/ai/generate', {
    method: 'POST',
    body: JSON.stringify({ topic, stance }),
  });
}

export async function getDebatePerspectives(id) {
  return request(`/debates/${id}/perspectives`);
}

export async function getOpinionEvolution(id) {
  return request(`/debates/${id}/opinion-evolution`);
}

export async function postOpinionEvolution(id, data) {
  return request(`/debates/${id}/opinion-evolution`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}


