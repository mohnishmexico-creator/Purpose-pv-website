const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Purpose PV | Until we meet again</title><style>
*{box-sizing:border-box}html,body{margin:0;min-height:100%;background:#f6f1e8;color:#292923}body{min-height:100vh;display:grid;place-items:center;padding:28px;font:17px/1.65 Georgia,serif}main{max-width:560px;text-align:center}h1{font-size:clamp(36px,9vw,58px);font-weight:normal;letter-spacing:.16em;margin:0}small{display:block;letter-spacing:.18em;font:11px Arial,sans-serif;margin:8px 0 40px;color:#465548}p{margin:18px 0}a{color:#465548;text-underline-offset:4px}hr{border:0;border-top:1px solid #d9d0c1;width:48px;margin:30px auto}
</style></head><body><main><h1>PURPOSE</h1><small>PUERTO VALLARTA</small><p>We are preparing our next chapter.<br>Thank you for your patience.</p><hr><p lang="es">Estamos preparando nuestro próximo capítulo.<br>Gracias por tu paciencia.</p><p><a href="mailto:info@purposepv.com">info@purposepv.com</a></p></main></body></html>`;
export default {
 async fetch(request, env) {
   if (env.MAINTENANCE_MODE === "off") return env.ASSETS.fetch(request);
   return new Response(request.method === "HEAD" ? null : page, {status:503,headers:{
     "Content-Type":"text/html; charset=utf-8",
     "Cache-Control":"no-store, max-age=0",
     "Retry-After":"3600",
     "X-Content-Type-Options":"nosniff",
     "X-Purpose-Maintenance":"active"
   }});
 }
};
