# 📻 VT-Funk & Chat System

Ein leichtgewichtiges Echtzeit-Funk- und Chatsystem auf Basis von **Node.js**, **Express**, **Socket.io** und **SQLite**, optimiert für den Einsatz in Schulen, Technik-AGs oder lokalen Netzwerken.

---

## 🚀 Features

* **Echtzeit-Kommunikation:** Blitzschneller Nachrichtenaustausch über WebSockets (Socket.io).
* **Rollenbasiertes System:** Unterscheidung zwischen **SCHUELER**, **LEHRER** und **DEV**.
* **Automatisierter Standard-DEV-Account:** Erstellt beim ersten Start automatisch einen uneingeschränkten Admin-Zugang (`DEV` / `DEV`).
* **Offline-Datenbankverwaltung:** Der DEV kann in der Leitstelle alle in der SQLite-Datenbank gespeicherten Accounts verwalten (Passwörter ändern oder Accounts löschen) – **egal ob die Nutzer online oder offline sind**.
* **Eigene Passwort-Änderung:** Jeder angemeldete Benutzer kann sein eigenes Passwort direkt über das Interface anpassen.
* **Status-Verwaltung:** Live-Anzeige von Stationen mit Status wie *Verfügbar*, *Beschäftigt*, *Pause* oder *Notrufbereitschaft*.
* **Notfall- & Panik-System:** Auslösen eines globalen Panik-Alarms mit optischem Blinken und haptischem Feedback (Vibration).
* **Automatische Server-Protokollierung:** Jede Nachricht wird automatisch mit genauem Datum und Uhrzeit in einer **`log.txt`** auf dem Server gespeichert.
* **Automatisierter Belastungstest:** Integrierter Stress-Test-Simulator im DEV-Panel.
* **Latenz- & IP-Überwachung:** Ping-Messung und IP-Anzeige im Admin-Bereich.

---

## 🛠️ Installation & Lokaler Start

1. **Repository klonen / Dateien herunterladen** in deinen Projektordner.
2. **Abhängigkeiten installieren:**
   Führe im Hauptverzeichnis deines Projekts folgendes aus:
   ```bash
   npm install


---


## 🔒 Wichtiger Hinweis zum Anfangen
1. **Es gibt bereits Konten im Voraus**
    | Benutzername | Passwort | Rechte
     --------------|----------|--------
    |   DEV        |   DEV    | Alles was Lehrer kann und Passwörter von allen zurücksetzen, Datenbank-Management, Account-Erstellung & -Löschung, Chat Belastungstest
    |   Lehrer     |  4321    | Chat leeren, Konten kicken, Alles was Schüler kann
    |   Schueler   |  0000    | Panik Button, Status ändern

2. Es gibt 4 Status **Verfügbar**, **Beschäftigt**, **Pause** und **Notfallbereitschaft**

3. Es gibt ein paar Designfehler es ist aber auch nur eine Alpha Version


---


## 💡 Falls es noch Ideen gibt bitte einfach Kommentieren