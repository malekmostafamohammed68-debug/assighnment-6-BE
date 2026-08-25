import { Router } from 'express';
import * as collectionController from './collection.controller.js';

const collectionRouter = Router();

collectionRouter.post('/books', collectionController.createBooksCollection);
collectionRouter.post('/authors', collectionController.createAuthorsCollection);
collectionRouter.post('/logs', collectionController.createLogsCappedCollection);

export default collectionRouter;