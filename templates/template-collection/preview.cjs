const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const mime = {html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',webp:'image/webp',png:'image/png',mp4:'video/mp4',svg:'image/svg+xml',woff2:'font/woff2'};
http.createServer((req,res) => {
  const pathname = new URL(req.url,'http://localhost').pathname;
  const file = path.resolve(__dirname, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
  if (!file.startsWith(__dirname + path.sep)) {res.writeHead(403).end();return;}
  fs.stat(file,(err,stat) => {
    if (err || !stat.isFile()) {res.writeHead(404).end();return;}
    const extension = path.extname(file).slice(1);
    const headers = {
      'Content-Type': mime[extension] || 'application/octet-stream',
      'Content-Length': stat.size
    };
    let status = 200;
    let streamOptions;
    if (extension === 'mp4') {
      headers['Accept-Ranges'] = 'bytes';
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
      if (req.method === 'GET' && range && (range[1] || range[2])) {
        const start = range[1] ? Number(range[1]) : Math.max(0, stat.size - Number(range[2]));
        const end = range[1] && range[2] ? Math.min(stat.size - 1, Number(range[2])) : stat.size - 1;
        if (start > end) {
          res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }).end();
          return;
        }
        status = 206;
        headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
        headers['Content-Length'] = end - start + 1;
        streamOptions = { start, end };
      }
    }
    res.writeHead(status, headers);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(file, streamOptions).pipe(res);
  });
}).listen(8766,'127.0.0.1', () => console.log('Local http://127.0.0.1:8766/'));
