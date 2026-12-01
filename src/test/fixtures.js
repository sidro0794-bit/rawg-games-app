// Datos de prueba con la forma que devuelve NUESTRO /api (ya recortados).
export const gameSummary = {
  id: 3498,
  slug: 'grand-theft-auto-v',
  name: 'Grand Theft Auto V',
  released: '2013-09-17',
  background_image: 'https://media.rawg.io/media/games/gta.jpg',
  metacritic: 92,
  rating: 4.47,
  platforms: [
    { id: 1, name: 'PC', slug: 'pc' },
    { id: 2, name: 'PlayStation', slug: 'playstation' },
    { id: 3, name: 'Xbox', slug: 'xbox' },
  ],
  genres: [{ id: 4, name: 'Action', slug: 'action' }],
};

export const gameDetail = {
  ...gameSummary,
  description: 'Primer párrafo.\nSegundo párrafo.',
  website: 'https://www.rockstargames.com/V/',
  developers: [{ id: 1, name: 'Rockstar North', slug: 'rockstar-north' }],
  publishers: [{ id: 2, name: 'Rockstar Games', slug: 'rockstar-games' }],
  esrb: 'Mature',
  playtime: 74,
};

export const gamesPage = (results = [gameSummary], extra = {}) => ({
  count: results.length,
  page: 1,
  hasNext: false,
  hasPrevious: false,
  results,
  ...extra,
});

export const jsonResponse = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json' },
});
