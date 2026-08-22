var express = require('express');
var app = express();
var http = require('http').createServer(app);
var io = require('socket.io')(http);
var sqlite3 = require('sqlite3').verbose();
var fs = require('fs');
var db = new sqlite3.Database('funk.db');

app.use(express.static('public'));
app.use(express.json());

db.serialize(() => {
    db.run("CREATE TABLE IF NOT EXISTS users (name TEXT PRIMARY KEY, password TEXT, role TEXT)", (err) => {
        if (!err) {
            db.run("INSERT OR IGNORE INTO users VALUES ('DEV', 'DEV', 'DEV')");
            db.run("INSERT OR IGNORE INTO users VALUES ('Lehrer', '4321', 'LEHRER')");
            db.run("INSERT OR IGNORE INTO users VALUES ('Schueler', '0000', 'SCHUELER')");
        }
    });
});

var users = [];

setInterval(() => {
    users.forEach(u => {
        u.pingStart = Date.now();
        io.to(u.id).emit('pingCheck');
    });
}, 3000);

io.on('connection', function(socket) {
    var clientIp = socket.handshake.headers['x-forwarded-for'] || socket.handshake.address;

    socket.on('pongResponse', () => {
        var u = users.find(x => x.id === socket.id);
        if (u && u.pingStart) {
            u.ping = Date.now() - u.pingStart;
            io.emit('updateUserList', users);
        }
    });

    socket.on('login', function(data) {
        db.get("SELECT role FROM users WHERE name = ? AND password = ?", [data.name, data.password], (err, row) => {
            if (row) {
                socket.name = data.name;
                socket.role = row.role;
                
                users = users.filter(u => u.name !== socket.name);

                users.push({ 
                    id: socket.id, 
                    name: socket.name, 
                    role: row.role, 
                    status: 'Verfügbar',
                    ip: clientIp,
                    ping: 0
                });

                socket.emit('loginSuccess', { name: socket.name, role: row.role });
                io.emit('updateUserList', users);
            } else {
                socket.emit('loginError', "Login fehlgeschlagen");
            }
        });
    });

    socket.on('setStatus', (s) => {
        var u = users.find(u => u.id === socket.id);
        if(u) u.status = s;
        io.emit('updateUserList', users);
    });

    socket.on('kick', (id) => {
        if (socket.role === 'DEV' || socket.role === 'LEHRER') {
            var targetUser = users.find(u => u.id === id);
            if (targetUser && targetUser.role === 'DEV') {
                socket.emit('adminMsg', "Fehler: Ein DEV kann nicht gekickt werden!");
                return;
            }
            io.to(id).emit('kicked');
        }
    });

    socket.on('clearChat', () => {
        if (socket.role === 'DEV' || socket.role === 'LEHRER') {
            io.emit('clearHistory');
        }
    });

    socket.on('addUser', (data) => {
        if (socket.role === 'DEV') {
            db.run("INSERT OR REPLACE INTO users (name, password, role) VALUES (?, ?, ?)", [data.name, data.password, data.role], (err) => {
                if (!err) {
                    socket.emit('adminMsg', "User " + data.name + " erfolgreich erstellt!");
                    sendDBUserList(socket);
                } else {
                    socket.emit('adminMsg', "Fehler beim Erstellen.");
                }
            });
        }
    });

    socket.on('getDBUsers', () => {
        if (socket.role === 'DEV') {
            sendDBUserList(socket);
        }
    });

    socket.on('deleteDBUser', (name) => {
        if (socket.role === 'DEV') {
            if (name === 'DEV') {
                socket.emit('adminMsg', "Der Haupt-DEV-Account kann nicht gelöscht werden!");
                return;
            }
            db.run("DELETE FROM users WHERE name = ?", [name], (err) => {
                if (!err) {
                    socket.emit('adminMsg', "Account " + name + " aus DB gelöscht.");
                    sendDBUserList(socket);
                } else {
                    socket.emit('adminMsg', "Fehler beim Löschen.");
                }
            });
        }
    });

    socket.on('changeDBPassword', (data) => {
        if (socket.role === 'DEV') {
            db.run("UPDATE users SET password = ? WHERE name = ?", [data.password, data.name], (err) => {
                if (!err) {
                    socket.emit('adminMsg', "Passwort für " + data.name + " geändert.");
                    sendDBUserList(socket);
                } else {
                    socket.emit('adminMsg', "Fehler beim Ändern des Passworts.");
                }
            });
        }
    });

    // Eigenes Passwort ändern (für alle eingeloggten Nutzer)
    socket.on('changeOwnPassword', (newPassword) => {
        if (socket.name) {
            db.run("UPDATE users SET password = ? WHERE name = ?", [newPassword, socket.name], (err) => {
                if (!err) {
                    socket.emit('adminMsg', "Dein Passwort wurde erfolgreich geändert!");
                    socket.emit('passwordChangedSuccess', newPassword);
                } else {
                    socket.emit('adminMsg', "Fehler beim Ändern des Passworts.");
                }
            });
        }
    });

    socket.on('data', (packet) => {
        if (packet.type === 'PRIO' && socket.role === 'SCHUELER') return;

        var timestamp = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '');
        var logLine = `[${timestamp}] [${packet.type}] ${packet.name}: ${packet.content}\n`;
        
        fs.appendFile('log.txt', logLine, (err) => {
            if (err) console.log("Fehler beim Schreiben der Log-Datei:", err);
        });

        io.emit('data', packet);
    });

    socket.on('disconnect', () => {
        users = users.filter(u => u.id !== socket.id);
        io.emit('updateUserList', users);
    });
});

function sendDBUserList(socket) {
    db.all("SELECT name, role FROM users", [], (err, rows) => {
        if (!err) {
            socket.emit('dbUserListResponse', rows);
        }
    });
}

http.listen(3000, '0.0.0.0', () => console.log('Server läuft auf Port 3000'));