// trip.html: the road trip is the whole page. Start driving straight away; "exit" goes back to the home page.
document.title='kevin / road trip';
CMD.about();
if(!inGame){document.body.insertAdjacentHTML('beforeend','<p style="position:fixed;inset:0;display:grid;place-content:center;gap:12px;text-align:center;padding:24px;font:16px system-ui;background:#fdfdfc;color:#1f1d1a;z-index:99">The road trip needs 3D (WebGL), and this browser doesn’t have it on.<a href="index.html" style="color:#e4472b">← back to Kevin’s page</a></p>')}
