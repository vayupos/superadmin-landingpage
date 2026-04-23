import http.client
import json

conn = http.client.HTTPConnection("127.0.0.1", 8001)
headers = {'Content-Type': 'application/json'}
payload = {
    "name": "Local Test User",
    "email": "local@test.com",
    "phone": "9876543210",
    "message": "Testing Phase 2 persistence"
}

conn.request("POST", "/api/contact", json.dumps(payload), headers)
res = conn.getresponse()
data = res.read()
print(data.decode("utf-8"))
conn.close()

# Now verify in leads
conn = http.client.HTTPConnection("127.0.0.1", 8001)
conn.request("GET", "/api/admin/leads")
res = conn.getresponse()
data = res.read()
print("Current Leads:")
print(data.decode("utf-8"))
conn.close()
