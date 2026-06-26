const router = require('express').Router();
const { body } = require('express-validator');
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Gerenciamento de tarefas
 */

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Listar tarefas do usuário
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, in_progress, done]
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [created_at, updated_at, due_date, priority, title]
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Lista paginada de tarefas
 *       401:
 *         description: Não autenticado
 */
router.get('/', taskController.list);

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: Buscar tarefa por ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Tarefa encontrada
 *       403:
 *         description: Acesso negado
 *       404:
 *         description: Tarefa não encontrada
 */
router.get('/:id', taskController.getById);

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Criar tarefa
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TaskInput'
 *     responses:
 *       201:
 *         description: Tarefa criada
 *       400:
 *         description: Dados inválidos
 */
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Título é obrigatório'),
    body('status').optional().isIn(['pending', 'in_progress', 'done']).withMessage('Status inválido'),
    body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Prioridade inválida'),
    body('due_date').optional().isDate().withMessage('Data inválida'),
  ],
  validate,
  taskController.create
);

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Atualizar tarefa
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TaskInput'
 *     responses:
 *       200:
 *         description: Tarefa atualizada
 *       403:
 *         description: Acesso negado
 *       404:
 *         description: Tarefa não encontrada
 */
router.put(
  '/:id',
  [
    body('title').optional().trim().notEmpty().withMessage('Título não pode ser vazio'),
    body('status').optional().isIn(['pending', 'in_progress', 'done']).withMessage('Status inválido'),
    body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Prioridade inválida'),
    body('due_date').optional().isDate().withMessage('Data inválida'),
  ],
  validate,
  taskController.update
);

/**
 * @swagger
 * /api/tasks/{id}/status:
 *   patch:
 *     summary: Atualizar apenas o status da tarefa
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, in_progress, done]
 *     responses:
 *       200:
 *         description: Status atualizado
 *       403:
 *         description: Acesso negado
 *       404:
 *         description: Tarefa não encontrada
 */
router.patch(
  '/:id/status',
  [body('status').isIn(['pending', 'in_progress', 'done']).withMessage('Status inválido')],
  validate,
  taskController.updateStatus
);

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Deletar tarefa
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Tarefa deletada
 *       403:
 *         description: Acesso negado
 *       404:
 *         description: Tarefa não encontrada
 */
router.delete('/:id', taskController.remove);

module.exports = router;
