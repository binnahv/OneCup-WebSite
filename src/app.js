require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
const port = process.env.PORT || 3000;

// Habilita CORS para qualquer origem (inclusive Live Server)
const cors = require('cors');
app.use(cors());

// Valida a configuração sem imprimir a URI (ela contém usuário e senha do banco)
if (!process.env.MONGODB_URI) {
    console.error('ERRO: A variável de ambiente MONGODB_URI não está definida. Copie .env.example para .env, preencha os valores e reinicie o servidor.');
    process.exit(1);
}
// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI).then(() => {
    console.log('Connected to MongoDB Atlas');
}).catch((error) => {
    console.error('Error connecting to MongoDB:', error);
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// View engine setup
app.set('views', path.join(__dirname, '../views'));
app.set('view engine', 'html');
app.engine('html', require('ejs').renderFile);

// Routes
const reservationRoutes = require('./routes/reservations');
const queueRoutes = require('./routes/queue');
app.use('/api/reservations', reservationRoutes);
app.use('/api/queue', queueRoutes);

// Atalhos curtos (o QR Code da recepção aponta para /fila)
app.get('/', (req, res) => res.redirect('/index.html'));
app.get('/fila', (req, res) => res.redirect('/index.html?acao=fila'));
app.get('/reservar', (req, res) => res.redirect('/index.html?acao=reserva'));
app.get('/minha-reserva', (req, res) => res.redirect('/index.html?acao=minha-reserva'));

// Páginas antigas agora são modais na tela inicial
app.get('/FilaEspera.html', (req, res) => res.redirect(301, '/index.html?acao=fila'));
app.get('/ReservarMesa.html', (req, res) => res.redirect(301, '/index.html?acao=reserva'));
app.get('/LoginReserva.html', (req, res) => res.redirect(301, '/index.html?acao=minha-reserva'));

// Serve os HTML da pasta /views (root impede acessar arquivos fora dela)
app.get('/*.html', (req, res) => {
    res.sendFile(req.path.substring(1), { root: path.join(__dirname, '../views') }, (err) => {
        if (err) res.redirect('/index.html');
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
    console.log(`Open http://localhost:${port} in your browser`);
});
