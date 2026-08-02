# Monkeypatch Starlette routing to resolve compatibility mismatch between FastAPI 0.109 and Starlette 1.x
import starlette.routing
_original_router_init = starlette.routing.Router.__init__
def _patched_router_init(self, *args, **kwargs):
    kwargs.pop("on_startup", None)
    kwargs.pop("on_shutdown", None)
    _original_router_init(self, *args, **kwargs)
    # Ensure startup/shutdown list attributes exist for FastAPI compatibility
    if not hasattr(self, "on_startup"):
        self.on_startup = []
    if not hasattr(self, "on_shutdown"):
        self.on_shutdown = []
starlette.routing.Router.__init__ = _patched_router_init


import argparse
import uvicorn
from app.core.database import engine, Base
# Import all model declarations to register tables with Base before creation
from app.models import *


def init_db():
    print("Initializing Database tables...")
    try:
        Base.metadata.create_all(bind=engine)
        print("Database tables initialized successfully!")
    except Exception as e:
        print(f"Error initializing database: {str(e)}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Lenny Growth Assistant Runner")
    parser.add_argument("--init-db", action="store_true", help="Initialize database tables")
    parser.add_argument("--port", type=int, default=8000, help="API server port")
    parser.add_argument("--host", type=str, default="0.0.0.0", help="API server host")
    args = parser.parse_args()

    if args.init_db:
        init_db()
    else:
        uvicorn.run("app.main:app", host=args.host, port=args.port, reload=True)
