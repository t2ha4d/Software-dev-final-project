import { Request, Response } from "express";
import * as bookService from "../services/book.service";
import { createBookSchema, updateBookSchema } from "../validation/book.schema";
import { AppError } from "../utils/AppError";

// Read the :id from the URL and make sure it is a positive whole number
function parseId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Book id must be a positive integer", 400);
  }
  return id;
}

// GET /books
export function getBooks(_req: Request, res: Response) {
  res.json(bookService.getAllBooks());
}

// GET /books/:id
export function getBook(req: Request<{ id: string }>, res: Response) {
  const book = bookService.getBookById(parseId(req.params.id));
  res.json(book);
}

// POST /books
export function createBook(req: Request, res: Response) {
  const data = createBookSchema.parse(req.body); // throws ZodError if invalid
  const book = bookService.createBook(data);
  res.status(201).json(book);
}

// PATCH /books/:id
export function updateBook(req: Request<{ id: string }>, res: Response) {
  const id = parseId(req.params.id);
  const data = updateBookSchema.parse(req.body);
  const book = bookService.updateBook(id, data);
  res.json(book);
}

// DELETE /books/:id
export function deleteBook(req: Request<{ id: string }>, res: Response) {
  bookService.deleteBook(parseId(req.params.id));
  res.status(204).send(); // 204 = success with no content
}
