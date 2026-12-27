"""Smoke-test GitHub Pages subpath entrypoints and local script/style references; no provider requests."""
from pathlib import Path
from urllib.parse import urljoin, urlparse
from urllib.request import urlopen, ProxyHandler, build_opener, Request
from html.parser import HTMLParser
import http.server, threading, tempfile, os
pages=['','assets/index.html','assets/apps/mapping/index.html','assets/apps/market-intel/index.html','assets/apps/journal/index.html','assets/apps/academy/index.html','assets/apps/academy/belajar/index.html','assets/apps/academy/trading-practice/candle-replay.html']
class Page(HTMLParser):
    def __init__(self):
        super().__init__();self.base=None;self.refs=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if tag=='base':self.base=attrs.get('href')
        if tag=='script' and attrs.get('src'):self.refs.append(attrs['src'])
        if tag=='link' and attrs.get('rel') in ('stylesheet','manifest','apple-touch-icon') and attrs.get('href'):self.refs.append(attrs['href'])
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
with tempfile.TemporaryDirectory() as tmp:
    root=Path.cwd()
    os.symlink(root,Path(tmp)/'Amy-fX-pwa',target_is_directory=True)
    handler=lambda *a,**kw: Handler(*a,directory=tmp,**kw)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/Amy-fX-pwa/'
    opener=build_opener(ProxyHandler({}))
    seen=set();missing=[]
    for page in pages:
        url=urljoin(base,page)
        with opener.open(url,timeout=5) as res:
            assert res.status==200
            parser=Page();parser.feed(res.read().decode('utf-8'))
        for ref in parser.refs:
            target=urljoin(urljoin(url,parser.base or ''),ref)
            if not target.startswith(base) or target in seen:continue
            seen.add(target)
            try:
                with opener.open(Request(target,method="HEAD"),timeout=5) as res:assert res.status==200
            except Exception as e:missing.append((page,ref,str(e)))
    server.shutdown()
    if missing:
        print('Missing local references:',missing);raise SystemExit(1)
    print(f'{len(pages)} entrypoints and {len(seen)} unique local resources served successfully under GitHub Pages project path.')
