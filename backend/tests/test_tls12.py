import socket
import ssl

hosts = [
    "ac-lzbsav5-shard-00-00.ocup6gi.mongodb.net",
    "ac-lzbsav5-shard-00-01.ocup6gi.mongodb.net",
    "ac-lzbsav5-shard-00-02.ocup6gi.mongodb.net",
]

for host in hosts:
    print(f"\nTesting: {host}")

    context = ssl.create_default_context()
    context.minimum_version = ssl.TLSVersion.TLSv1_2
    context.maximum_version = ssl.TLSVersion.TLSv1_2

    try:
        with socket.create_connection((host, 27017), timeout=10) as sock:
            with context.wrap_socket(sock, server_hostname=host) as tls:
                print("TLS SUCCESS")
                print("Version:", tls.version())
                print("Cipher:", tls.cipher())

    except Exception as error:
        print("TLS FAILED:", repr(error))