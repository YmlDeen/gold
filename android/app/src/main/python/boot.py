import os, threading

server = None

def start(home):
    global server
    if server:
        return
    os.environ["GOLD_HOME"] = home
    import gold
    gold.PORT = 8765
    server = gold.ThreadingHTTPServer(("127.0.0.1", gold.PORT), gold.Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
