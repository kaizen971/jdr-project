import axios from 'axios';

// Configuration de l'API
const API_BASE_URL = 'https://0f29784e13f3.ngrok-free.app/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Services API

export const characterService = {
  create: (characterData) => api.post('/characters/create', characterData),
  get: (userId) => api.get(`/characters/${userId}`),
  update: (userId, data) => api.patch(`/characters/${userId}`, data),
  addCurrency: (userId, currency) => api.post(`/characters/${userId}/currency/add`, currency),
  removeCurrency: (userId, currency) => api.post(`/characters/${userId}/currency/remove`, currency),
  addItem: (userId, item) => api.post(`/characters/${userId}/inventory/add`, { item }),
  equipItem: (userId, itemIndex) => api.post(`/characters/${userId}/equip/${itemIndex}`),
};

export const eventService = {
  getDaily: (userId) => api.get(`/events/daily/${userId}`),
  resolve: (userId, eventId, choiceId) => api.post('/events/resolve', { userId, eventId, choiceId }),
  create: (eventData) => api.post('/events/create', eventData),
  getAll: () => api.get('/events'),
};

export const storyService = {
  create: (storyData) => api.post('/stories/create', storyData),
  start: (userId, characterId, title, description, invitedPlayers) =>
    api.post('/stories/start', { userId, characterId, title, description, invitedPlayers }),
  join: (storyId, userId, characterId) => api.post(`/stories/${storyId}/join`, { userId, characterId }),
  getByPlayer: (userId) => api.get(`/stories/player/${userId}`),
  getAvailableCharacters: () => api.get('/stories/available-characters'),
  generateEvent: (storyId) => api.post(`/stories/${storyId}/generate-event`),
  nextChapter: (storyId) => api.post(`/stories/${storyId}/next-chapter`),
  getAll: () => api.get('/stories'),
};

export const itemService = {
  create: (itemData) => api.post('/items/create', itemData),
  getAll: () => api.get('/items'),
  getByName: (name) => api.get(`/items/${name}`),
};

export const multiplayerService = {
  getEvent: (storyId) => api.get(`/multiplayer/event/${storyId}`),
  resolve: (userId, storyId, eventId, choiceId) =>
    api.post('/multiplayer/resolve', { userId, storyId, eventId, choiceId }),
  getSummary: (storyId, eventId) => api.get(`/multiplayer/summary/${storyId}/${eventId}`),
  getParty: (storyId) => api.get(`/multiplayer/party/${storyId}`),
};

export default api;
