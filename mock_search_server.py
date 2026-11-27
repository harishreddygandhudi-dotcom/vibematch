"""
Mock Search Service for local testing (replaces SearXNG).
Provides fake but realistic college search results.
"""

import asyncio
import json
from aiohttp import web

MOCK_COLLEGES = [
    {
        "title": "MIT - Computer Science",
        "url": "https://example.com/mit-cs",
        "content": "MIT Computer Science program. Admission cutoff: GPA 3.9, SAT 1550. Tuition: $60k/year. Located in Cambridge, MA. #1 ranked CS program."
    },
    {
        "title": "Stanford University - Engineering",
        "url": "https://example.com/stanford-eng",
        "content": "Stanford Engineering program. Admission cutoff: GPA 3.95, SAT 1540. Tuition: $58k/year. Located in Palo Alto, CA. Top-tier tech school."
    },
    {
        "title": "UC Berkeley - Computer Science",
        "url": "https://example.com/berkeley-cs",
        "content": "UC Berkeley EECS program. Admission cutoff: GPA 3.8, SAT 1490. Tuition: $16k/year (in-state). Located in Berkeley, CA. Highly affordable."
    },
    {
        "title": "CMU - School of Computer Science",
        "url": "https://example.com/cmu-cs",
        "content": "Carnegie Mellon CS. Admission cutoff: GPA 3.9, SAT 1530. Tuition: $62k/year. Located in Pittsburgh, PA. Top #2 CS program."
    },
    {
        "title": "Harvard University - Computer Science",
        "url": "https://example.com/harvard-cs",
        "content": "Harvard CS program. Admission cutoff: GPA 3.97, SAT 1560. Tuition: $57k/year. Located in Cambridge, MA. Ivy League prestige."
    },
]

async def search_handler(request):
    """Mock SearXNG /search endpoint."""
    query = request.rel_url.query.get('q', 'colleges')
    fmt = request.rel_url.query.get('format', 'json')
    
    print(f"[MOCK SEARCH] Query: {query}")
    
    # Filter colleges based on query keywords
    results = MOCK_COLLEGES
    if 'cheap' in query.lower() or 'affordable' in query.lower() or 'under' in query.lower():
        results = [c for c in MOCK_COLLEGES if 'affordable' in c['content'].lower() or 'under' in c['content'].lower()]
    if 'california' in query.lower() or 'ca' in query.lower():
        results = [c for c in MOCK_COLLEGES if 'CA' in c['content']]
    if 'engineering' in query.lower():
        results = [c for c in MOCK_COLLEGES if 'Engineering' in c['title']]
    if 'computer science' in query.lower() or 'cs' in query.lower():
        results = [c for c in MOCK_COLLEGES if 'CS' in c['title'] or 'Science' in c['title']]
    
    if fmt == 'json':
        return web.Response(
            text=json.dumps({'results': results}),
            content_type='application/json'
        )
    else:
        html = "<html><body>"
        for r in results:
            html += f"<h3>{r['title']}</h3><p>{r['content']}</p>"
        html += "</body></html>"
        return web.Response(text=html, content_type='text/html')

async def start():
    app = web.Application()
    app.router.add_get('/search', search_handler)
    app.router.add_get('/', lambda r: web.Response(text="Mock Search Service Running", content_type='text/plain'))
    
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, '0.0.0.0', 8081)
    await site.start()
    print("[MOCK SEARCH] Listening on http://0.0.0.0:8080")
    
    while True:
        await asyncio.sleep(1)

if __name__ == '__main__':
    asyncio.run(start())
