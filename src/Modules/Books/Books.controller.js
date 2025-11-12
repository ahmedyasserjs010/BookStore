import { Router } from "express";
import * as BooksService from "./Books.service.js";

const controller = Router();

controller.post("/createBook", BooksService.createBook);


export default controller;