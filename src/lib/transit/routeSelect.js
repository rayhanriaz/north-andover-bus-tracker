// Selects the route for a bus, supporting separate AM and PM runs.
// Routes link to a bus via `home_bus_number`; `shift` ('am'|'pm', default 'am')
// tags which run a route serves. The active run is chosen by time of day.

export const shiftForNow = (now = Date.now()) =>
  new Date(now).getHours() < 12 ? 'am' : 'pm';

export const routesForBus = (routes, busNumber) =>
  routes.filter((r) => String(r.home_bus_number) === String(busNumber));

// Route for the active run at this time of day (live tracking, admin map, speed alerts).
export const activeRouteForBus = (routes, busNumber, now) => {
  const rs = routesForBus(routes, busNumber);
  if (!rs.length) return undefined;
  if (rs.length === 1) return rs[0];
  const want = shiftForNow(now);
  return rs.find((r) => (r.shift || 'am') === want) || rs[0];
};

// AM (morning) route for a bus, used for setup and stop display.
export const amRouteForBus = (routes, busNumber) => {
  const rs = routesForBus(routes, busNumber);
  return rs.find((r) => (r.shift || 'am') === 'am') || rs[0];
};