import pinball from './pinball.js';
const pin = '/games/2026-07-14/pinball-dreams-ii';
const retired = '/games/2026-07-17/stunt-car-racer';
export default {
  async fetch(request,env,ctx) {
    const {pathname} = new URL(request.url);
    if (pathname === retired || pathname.startsWith(retired+'/')) {
      return new Response('Game retired', {status:410,headers:{'Cache-Control':'no-store'}});
    }
    if (pathname === pin || pathname.startsWith(pin+'/')) {
      // Pinball’s server expects its own root. Confine its asset view to one game.
      const ASSETS = {fetch(input,init) {
        const req = new Request(input,init);
        const url = new URL(req.url);
        url.pathname = pin + url.pathname;
        return env.ASSETS.fetch(new Request(url,req));
      }};
      return pinball.fetch(request,{ASSETS,LEADERBOARD_DB:env.LEADERBOARD_DB},ctx);
    }
    // Asset misses (including entry pages, service workers, legacy redirects
    // and the catalog) continue to the site's existing Pages Functions.
    return fetch(request);
  }
};
