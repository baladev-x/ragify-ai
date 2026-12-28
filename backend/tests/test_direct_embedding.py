import requests

url = "http://127.0.0.1:11434/api/embed"

payload = {
    "model": "nomic-embed-text",
    "input": [
        "Python is a programming language",
        "FastAPI is a Python web framework"
    ]
}

response = requests.post(url, json=payload, timeout=120)

print("Status:", response.status_code)

data = response.json()

print("Number of embeddings:", len(data["embeddings"]))
print("Vector dimensions:", len(data["embeddings"][0]))
print("First 5 values:", data["embeddings"][0][:5])