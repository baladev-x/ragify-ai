from app.database.mongodb import db
from app.core.security import verify_password

users = db["users"]

email = "ragtester02@example.com"

user = users.find_one({"email": email})

if user is None:
    print("USER NOT FOUND")
else:
    print("USER FOUND")
    print("Fields:", list(user.keys()))

    stored_hash = user.get("hashed_password")

    if not stored_hash:
        stored_hash = user.get("password_hash")

    print("Password hash exists:", bool(stored_hash))

    if stored_hash:
        password = input("Enter the registered password: ")

        print(
            "Password verification:",
            verify_password(password, stored_hash)
        )