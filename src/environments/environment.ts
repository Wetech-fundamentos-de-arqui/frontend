//deploy previo = http://20.81.154.140:8080/
//deploy actual = https://weride.duckdns.org/api/v1
//probando
export const environment = {
  production: false,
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
