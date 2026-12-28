import requests

url = "http://127.0.0.1:11434/api/tags"

try:
    response = requests.get(url, timeout=10)

    print("Status Code:", response.status_code)
    print("Response:", response.json())

except Exception as e:
    print("Connection Error:", e)