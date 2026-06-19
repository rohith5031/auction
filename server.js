// server.js
const express = require('express');
const path = require('path');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

// serve static files from public/
app.use(express.static(path.join(__dirname, 'public')));

// basic index redirect (optional)
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);

  // Admin starts auction (admin emits "startAuction")
  socket.on('startAuction', (player) => {
    console.log('startAuction received from', socket.id, player && player.name);
    // broadcast new player to all clients
    io.emit('newPlayer', player);
  });

  // Admin or client places bid (client emits "newBid")
  socket.on('newBid', (bid) => {
    console.log('newBid', bid);
    // broadcast bid update to everyone
    io.emit('newBid', bid);
  });

  // Admin ends auction for player (admin emits "playerSold")
  socket.on('playerSold', (finalData) => {
    console.log('playerSold', finalData);
    io.emit('playerSold', finalData);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
