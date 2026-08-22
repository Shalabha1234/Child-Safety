
import requests
import time

# Django backend endpoint
# Local:
# API_URL = "http://127.0.0.1:8000/live-data/"

# Deployed:
API_URL = "https://child-safety-us4x.onrender.com/live-data/"

# IMPORTANT:
# Change this to the Hardware ID you created in Django Admin.
HARDWARE_ID = "101"


def send_data(latitude, longitude, temperature, emergency="safe"):
    data = {
        "hardware_id": HARDWARE_ID,
        "latitude": latitude,
        "longitude": longitude,
        "temperature": temperature,
        "emergency": emergency,
    }

    try:
        response = requests.post(API_URL, json=data)

        print("\nSending data:")
        print(data)

        print("Status:", response.status_code)
        print("Response:", response.text)

    except requests.exceptions.ConnectionError:
        print("\n❌ Could not connect to the Django backend.")
        print("Make sure the deployed backend is available at:")
        print("https://child-safety-us4x.onrender.com/")

def main():
    print("===================================")
    print("   CHILD SAFETY HARDWARE SIMULATOR")
    print("===================================")
    print("Hardware ID:", HARDWARE_ID)

    while True:
        print("\nChoose a scenario:")
        print("1. Normal location")
        print("2. High temperature")
        print("3. Emergency button")
        print("4. Move outside safe zone")
        print("5. Exit")

        choice = input("\nEnter your choice: ")

        if choice == "1":
            send_data(
                latitude=11.8745,
                longitude=75.3704,
                temperature=36.5,
                emergency="safe"
            )

        elif choice == "2":
            send_data(
                latitude=11.8745,
                longitude=75.3704,
                temperature=40.5,
                emergency="safe"
            )

        elif choice == "3":
            send_data(
                latitude=11.8745,
                longitude=75.3704,
                temperature=36.5,
                emergency="alert"
            )

        elif choice == "4":
            send_data(
                latitude=11.9000,
                longitude=75.5000,
                temperature=36.5,
                emergency="safe"
            )

        elif choice == "5":
            print("Simulator stopped.")
            break

        else:
            print("Invalid choice.")

        time.sleep(1)


if __name__ == "__main__":
    main()

