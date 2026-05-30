import urllib.request
import urllib.error
import json


def main() -> None:
    url = "http://127.0.0.1:8000/chat/stream"

    payload = {
        "query": "hello",
        "user_id": "9be01b6b-552d-4c37-a03c-f4441832b54b",
        "project_id": "9be01b6b-552d-4c37-a03c-f4441832b54b",
        "repo_id": "all",
        "think": False,
    }
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(req) as f:
            print("STATUS:", f.status)
            print("BODY:", f.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        print(f"STATUS: {e.code}")
        print(f"BODY: {e.read().decode('utf-8')}")
    except Exception as e:
        print("ERROR:", e)


if __name__ == "__main__":
    main()
