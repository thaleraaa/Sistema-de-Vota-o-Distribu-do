import cors from 'cors'
import express, {Request, Response, NextFunction } from 'express'
import { router } from './routes';

const app = express();
const port = 3333

app.use(express.json());
app.use(cors());
app.use(router);

app.listen(port, () => {
    console.log("Servidor rodando na porta 3333 - Projeto Eventos");
});