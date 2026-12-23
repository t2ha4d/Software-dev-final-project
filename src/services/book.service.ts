import { Book } from "../types/book";
import { CreateBookInput, UpdateBookInput } from "../validation/book.schema";
import { AppError } from "../utils/AppError";

// In-memory "database": data is lost when the server restarts
const books: Book[] = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin", genre: "Programming", available: true },
  { id: 2, title: "1984", author: "George Orwell", genre: "Fiction", available: false },
];

// Simple counter to give each new book a unique id
let nextId = 3;

export function getAllBooks(): Book[] {
  return books;
}

export function getBookById(id: number): Book {
  const book = books.find((b) => b.id === id);
  if (!book) {
    throw new AppError(`Book with id ${id} not found`, 404);
  }
  return book;
}

export function createBook(data: CreateBookInput): Book {
  const newBook: Book = { id: nextId++, ...data };
  books.push(newBook);
  return newBook;
}

export function updateBook(id: number, data: UpdateBookInput): Book {
  const book = getBookById(id); // throws 404 if missing
  Object.assign(book, data); // copy only the fields that were sent
  return book;
}

export function deleteBook(id: number): void {
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) {
    throw new AppError(`Book with id ${id} not found`, 404);
  }
  books.splice(index, 1);
}
