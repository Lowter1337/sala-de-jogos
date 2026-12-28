import { createReadStream } from 'node:fs';
import { stat, readFile } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { brotliCompress, gzip, constants } from 'node:zlib';
import { promisify } from 'node:util';

const br = promisify(brotliCompress);
const gz = promisify(gzip);

function encoding(header = '') {
  const options = new Map();
  for (const value of header.toLowerCase().split(',')) {
    const [key, quality] = value.trim().split(/\s*;\s*q=/);
    options.set(key, quality == null ? 1 : Number(quality));
  }
  const weight = key => options.get(key) ?? options.get('*') ?? 0;
  return ['br', 'gzip'].filter(key => weight(key) > 0).sort((a,b) => weight(b) - weight(a))[0];
}

export function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || !(match[1] || match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  return Number.isSafeInteger(start) && start <= end ? { start, end } : null;
}

// Only serve files explicitly included in the build manifest. Media is streamed,
// never loaded as part of the server startup or retained in the response cache.
export function staticFiles(manifest) {
  const files = new Map(manifest.map(([path, file, type]) => [
    path, { url: new URL('./public/' + file, import.meta.url), type, versions: new Map() }
  ]));
  async function textVersion(file, codec) {
    const body = await readFile(file.url);
    if (codec === 'br') return br(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } });
    return codec === 'gzip' ? gz(body) : body;
  }
  return async function serve(req, res, path) {
    const file = files.get(path);
    if (!file || !['GET','HEAD'].includes(req.method)) return false;
    const head = req.method === 'HEAD';
    try {
      const { size, mtimeMs } = await (file.metadata ??= stat(file.url));
      const text = file.type.startsWith('text/');
      const media = /^(video|audio)\//.test(file.type);
      const codec = text && size >= 900 && encoding(req.headers['accept-encoding']);
      const tag = '"' + size + '-' + mtimeMs + '-' + (codec || 'raw') + '"';
      const headers = {
        'Content-Type': text && !file.type.includes('charset') ? file.type + '; charset=utf-8' : file.type,
        'Cache-Control': text ? 'no-cache' : 'public, max-age=86400',
        'ETag': tag,
      };
      if (text) headers.Vary = 'Accept-Encoding';
      if (media) headers['Accept-Ranges'] = 'bytes';
      if (req.headers['if-none-match']?.split(/,\s*/).includes(tag)) {
        res.writeHead(304, headers);res.end();return true;
      }
      if (text) {
        const key = codec || 'raw';
        if (!file.versions.has(key)) file.versions.set(key, textVersion(file, codec));
        const body = await file.versions.get(key);
        if (codec) headers['Content-Encoding'] = codec;
        res.writeHead(200, { ...headers, 'Content-Length': body.length });
        res.end(head ? undefined : body);
        return true;
      }
      const wantsRange = media && !head && req.headers.range &&
        (!req.headers['if-range'] || req.headers['if-range'] === tag);
      const range = wantsRange && byteRange(req.headers.range, size);
      if (wantsRange && !range) {
        res.writeHead(416, { ...headers, 'Content-Range': 'bytes */' + size });
        res.end();return true;
      }
      if (range) headers['Content-Range'] = 'bytes ' + range.start + '-' + range.end + '/' + size;
      headers['Content-Length'] = range ? range.end - range.start + 1 : size;
      res.writeHead(range ? 206 : 200, headers);
      if (head) res.end();
      else await pipeline(createReadStream(file.url, range || {}), res);
    } catch (error) {
      file.metadata = undefined;file.versions.clear();
      if (!res.headersSent && !res.destroyed) {
        res.writeHead(error.code === 'ENOENT' ? 404 : 503);res.end();
      }
    }
    return true;
  };
}
