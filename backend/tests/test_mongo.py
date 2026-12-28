
from pymongo import MongoClient
from dotenv import load_dotenv
import os
import certifi

load_dotenv()

uri = os.getenv("MONGODB_URI")

if not uri:
    raise ValueError("MONGODB_URI not found in .env")

print("Testing MongoDB Atlas connection...")
print("TLS CA:", certifi.where())

client = MongoClient(
    uri,
    tls=True,
    tlsCAFile=certifi.where(),
    serverSelectionTimeoutMS=15000
)

try:
    result = client.admin.command("ping")
    print("Ping result:", result)
    print("MongoDB Atlas connected successfully!")

except Exception as error:
    print("MongoDB connection failed:")
    print(repr(error))

finally:
    client.close()
