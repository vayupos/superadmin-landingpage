import urllib.request
import json

res = urllib.request.urlopen("http://127.0.0.1:8002/openapi.json")
data = json.load(res)
for path in data["paths"]:
    print(path)
