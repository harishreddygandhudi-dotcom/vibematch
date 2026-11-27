from aiohttp import web
from livekit import api
import json

async def handle_token(request):
    token = api.AccessToken("devkey", "secret").with_identity("user").with_name("User").with_grants(api.VideoGrants(room_join=True, room="test")).to_jwt()
    return web.Response(text=json.dumps({"token": token}), content_type="application/json", headers={"Access-Control-Allow-Origin": "*"})

app = web.Application()
app.router.add_get('/api/token', handle_token)

if __name__ == '__main__':
    web.run_app(app, port=8001)
