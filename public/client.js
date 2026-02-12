//import { io } from "https://cdn.socket.io/4.8.1/socket.io.esm.min.js";
const socket = io({
    auth: {
        serverOffset: 0,
        token:'123',
        username:'Richard'
    }
});

const form = document.getElementById('form');
const input = document.getElementById('input');
const messages = document.getElementById('messages');

socket.on('chat message', (msg, serverOffset) => {
    const item = `<li>${msg}</li>`;
    messages.insertAdjacentHTML('beforeend', item);

    socket.auth.serverOffset = serverOffset;
});

form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value) {
        socket.emit('chat message', input.value);
        input.value = '';
    }
});