# ⚡ EcoPulse – Smart Energy Monitoring Dashboard

## Project Overview

EcoPulse is a web-based energy monitoring system that helps track and analyze electricity consumption across different buildings and rooms. The system provides real-time insights through dashboards, analytics, alerts, and visual charts to promote efficient energy management.

---

## Objectives

* Monitor energy consumption of rooms and buildings.
* Identify high-energy usage areas.
* Provide visual analytics using charts.
* Store and manage energy records using a database.
* Help organizations optimize energy utilization.

---

## Technologies Used

### Frontend

* HTML5
* CSS3
* JavaScript

### Backend

* Node.js
* Express.js

### Database

* MySQL

### Libraries & Packages

* Chart.js
* mysql2
* cors
* bcryptjs
* jsonwebtoken

### Version Control

* Git
* GitHub

---

## Features

### Dashboard

* View energy consumption records.
* Search buildings instantly.
* Display total rooms and total energy usage.

### Energy Analytics

* Building-wise energy consumption analysis.
* Monthly energy trend visualization.
* Average energy usage statistics.

### Alerts System

* Detect high energy consumption.
* Display critical energy alerts.

### Leaderboard

* Shows top energy-consuming rooms/buildings.

### Data Management

* Add new energy records.
* Store records in MySQL database.

---

## System Architecture

User

↓

Frontend (HTML, CSS, JavaScript)

↓

REST API (Node.js + Express)

↓

MySQL Database

↓

Analytics & Dashboard Visualization

---

## Database Tables

### Buildings

* building_id
* building_name

### Rooms

* room_id
* room_name

### Energy Logs

* log_id
* room_id
* building_id
* energy_used
* log_date

---

## How to Run

### Backend

1. Open terminal.
2. Navigate to backend folder.

```bash
cd backend
```

3. Install dependencies.

```bash
npm install
```

4. Start server.

```bash
node server.js
```

Server runs on:

```text
http://localhost:8080
```

### Frontend

Open:

```text
frontend/index.html
```

in your browser.

---

## Academic Relevance

This project demonstrates:

* Database Management System (DBMS)
* Full Stack Web Development
* REST API Development
* Data Visualization
* Energy Monitoring & Analytics

---

##Developed By

Sharana Kosanam
Swati Ray 
