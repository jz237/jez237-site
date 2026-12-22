"""Keeps pictures the page sends while testing: POST /<name> on localhost only → work/shots/<name>.png"""
import http.server, os, re
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'work', 'shots'); os.makedirs(OUT, exist_ok=True)
class H(http.server.BaseHTTPRequestHandler):
    def end(self, c): self.send_response(c); self.send_header('Access-Control-Allow-Origin', 'http://localhost:3000'); self.send_header('Access-Control-Allow-Headers', '*'); self.end_headers()
    def do_OPTIONS(self): self.end(204)
    def do_POST(self):
        n = re.sub(r'[^\w-]', '', self.path); d = self.rfile.read(int(self.headers['Content-Length'])); open(os.path.join(OUT, n + '.png'), 'wb').write(d); self.end(200)
    def log_message(self, *a): pass
http.server.HTTPServer(('127.0.0.1', 8799), H).serve_forever()
