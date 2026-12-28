import socket
import ssl

hostname = "ac-lzbsav5-shard-00-00.ocup6gi.mongodb.net"
port = 27017

context = ssl.create_default_context()

print("Testing TCP + TLS...")
print("OpenSSL:", ssl.OPENSSL_VERSION)

try:
    with socket.create_connection((hostname, port), timeout=10) as sock:
        print("TCP connection successful")

        with context.wrap_socket(sock, server_hostname=hostname) as tls:
            print("TLS connection successful")
            print("TLS version:", tls.version())
            print("Cipher:", tls.cipher())

except Exception as error:
    print("TLS test failed:", repr(error))
