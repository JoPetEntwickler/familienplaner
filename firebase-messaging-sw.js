/* Empfängt Benachrichtigungen, auch wenn die 4Peters-App geschlossen ist. */
importScripts(
  'https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js'
);
firebase.initializeApp({
  apiKey: 'AIzaSyAVkh9n9lbw_o95DJp6Dj8TM0nXS7Dllqs',
  authDomain: 'die-4-peters.firebaseapp.com',
  projectId: 'die-4-peters',
  storageBucket: 'die-4-peters.firebasestorage.app',
  messagingSenderId: '997816517426',
  appId: '1:997816517426:web:216a75ea243d4f7a6a8d2b',
});
firebase.messaging(); // zeigt eingehende Nachrichten an und öffnet beim Antippen die App
