
const firebaseConfig = {
    apiKey: "AIzaSyBbz-sGu3OaURrFKWndLZ4WimJ6i0PdfKw",
    authDomain: "velorielle-bcd8f.firebaseapp.com",
    projectId: "velorielle-bcd8f",
    storageBucket: "velorielle-bcd8f.firebasestorage.app",
    messagingSenderId: "847484590360",
    appId: "1:847484590360:web:6e689cb99016aff49e266d"
};


if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

window.auth = firebase.auth();
window.db = firebase.firestore();