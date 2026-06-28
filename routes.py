"""
Registers two GET endpoints used by the frontend:

  GET /prompt_style_selector/csvs
      Returns a JSON array of CSV filenames found in the styles/ folder.

  GET /prompt_style_selector/styles?file=<filename>
      Returns a JSON array of style names (the 'name' column) from that CSV.
"""

try:
    from aiohttp import web
    from server import PromptServer

    from .utils import get_style_files, get_style_names

    @PromptServer.instance.routes.get("/prompt_style_selector/csvs")
    async def api_list_csvs(request):
        return web.json_response(get_style_files())

    @PromptServer.instance.routes.get("/prompt_style_selector/styles")
    async def api_get_styles(request):
        csv_file = request.query.get("file", "")
        names = get_style_names(csv_file) if csv_file else []
        return web.json_response(names)

except Exception as exc:
    print(f"[PromptStyleSelector] Could not register API routes: {exc}")
