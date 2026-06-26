const express = require('express');
const swaggerUi = require('swagger-ui-express');
const specs = require('./swagger/config');

const app = express();

app.use(express.json());

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(specs));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));

app.get('/health', (_, res) => res.json({ status: 'ok' }));

app.use((req, res) => res.status(404).json({ success: false, error: 'Rota não encontrada' }));

module.exports = app;
