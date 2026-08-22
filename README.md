# Child Safety

A hardware-based child safety and monitoring system designed to help parents monitor a child's location, safety status, and environmental conditions in real time.

The system combines an **IoT wearable device** with a web-based dashboard. The wearable collects location and sensor data and communicates it to the backend, while parents can monitor the child's status, configure safe zones, and receive alerts through the dashboard.

## Features

* 📍 **GPS Location Tracking**

  * Tracks the child's real-time location.
  * Sends location data to the monitoring system.

* 🆘 **Emergency SOS Button**

  * Allows the child to trigger an emergency alert.
  * Sends an alert to the parent when activated.

* 🌡️ **Temperature Monitoring**

  * Monitors the child's surrounding temperature using a temperature sensor.

* 🛡️ **Safe Zone Monitoring**

  * Parents can define safe zones such as home or school.
  * Alerts are generated when the child leaves a defined safe zone.

* 📱 **Parent Dashboard**

  * View child information and linked hardware.
  * Monitor location through a live map.
  * View safety alerts and alert history.
  * Manage safe zones.

* 🔐 **User Authentication**

  * Secure registration and login.
  * Password management and account controls.

* ⚙️ **Hardware Management**

  * Register and manage IoT safety devices.
  * Link hardware devices to user accounts.

## Hardware

The project uses an IoT-based wearable device built around an **ESP32**.

### Main Components

* ESP32
* GPS module
* GSM module
* Temperature sensor (DS18B20)
* Emergency/SOS button
* IoT wearable device

The ESP32 collects data from the connected sensors and communicates the information to the backend system.

## System Architecture

```text
        ┌──────────────────────┐
        │    Child Wearable    │
        │                      │
        │       ESP32          │
        │      /  |  \         │
        │    GPS LM35 SOS      │
        │        GSM           │
        └──────────┬───────────┘
                   │
                   │ Sensor & Location Data
                   ▼
        ┌──────────────────────┐
        │       Backend        │
        │   Django REST API    │
        └──────────┬───────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │       Database       │
        │       SQLite         │
        └──────────┬───────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │   Parent Dashboard   │
        │                      │
        │  • Live Location     │
        │  • Safe Zones        │
        │  • Alerts            │
        │  • Hardware          │
        └──────────────────────┘
```

## Software Stack

### Hardware

* ESP32
* GPS
* GSM
* LM35 Temperature Sensor
* SOS Button

### Backend

* Python
* Django
* Django REST Framework
* SQLite

### Frontend

* React
* Vite
* JavaScript
* Tailwind CSS
* React Router
* Axios

### Other

* GPS-based location tracking
* REST APIs
* IoT communication
* Email notifications

## Project Structure

```text
CHILD-SAFETY/
│
├── CLIENT/
│   └── child_safety/
│       ├── src/
│       ├── public/
│       └── package.json
│
├── SERVER/
│   └── child_safety/
│       ├── management/
│       ├── child_safety/
│       ├── manage.py
│       └── requirements.txt
│
└── README.md
```

## Getting Started

### Backend

Navigate to the server directory:

```bash
cd SERVER/child_safety
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run migrations:

```bash
python manage.py migrate
```

Start the Django server:

```bash
python manage.py runserver
```

The backend will run at:

```text
http://127.0.0.1:8000/
```

### Frontend

Open another terminal and navigate to:

```bash
cd CLIENT/child_safety
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will be available through the Vite development server.

## How It Works

1. The child wears the IoT safety device.
2. The ESP32 collects GPS and sensor information.
3. The device sends the collected data to the backend.
4. The backend processes and stores the information.
5. Parents can view the child's information through the dashboard.
6. Safe-zone violations and emergency events generate alerts.
7. Parents can monitor the child's location and safety status through the dashboard.

## Project Goal

The goal of **Child Safety** is to combine IoT hardware, real-time location tracking, sensors, and a web-based monitoring system to provide parents with a simple way to monitor and respond to potential safety situations.

## Future Improvements

* Mobile application for parents
* Improved real-time location tracking
* Additional wearable sensors
* Battery and power monitoring
* Push notifications
* Cloud deployment
* Improved hardware enclosure and wearable design
