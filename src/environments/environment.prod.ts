export const environment = {
  production: true,
  // Pega aquí tu token público de Mapbox (pk.) antes de ejecutar o compilar.
  mapboxAccessToken: '',
  apiUrl: '/api/v1',
  endpoints: {
    users: '/profiles',
    vehicles: '/vehicles',
    plans: '/plans',
    locations: '/location',
    bookings: '/bookings',
    notifications: '/notifications',
    favorites: '/favorites',
    trips: '/trips',
    payments: '/payments',
    unlockRequests: '/unlockRequests',
    problemReports: '/problem-reports'
  }
};
