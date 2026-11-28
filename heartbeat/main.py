import os
import requests

# Optional ping for a separately deployed demonstration backend.
def wake_server():
    url = os.environ.get('TUTOR_BOARD_WAKE_URL')
    if not url:
        print('Set TUTOR_BOARD_WAKE_URL to ping your own backend.')
        return
    try:
        response = requests.get(url, timeout=10)
        print(f'Wake request returned HTTP {response.status_code}')
    except requests.RequestException as exc:
        print(f'Wake request failed: {exc}')

if __name__ == '__main__':
    wake_server()
