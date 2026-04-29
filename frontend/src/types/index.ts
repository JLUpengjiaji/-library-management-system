export interface Result<T> {
  code: number
  message: string
  data: T
}

export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
  pages: number
}

export interface Admin {
  id: number
  username: string
  name: string
}

export interface LoginResponse {
  token: string
  username: string
  name: string
}

export interface Book {
  id?: number
  title: string
  author: string
  isbn: string
  category: string
  stock: number
  available: number
  createdTime?: string
  updatedTime?: string
}

export interface Reader {
  id?: number
  name: string
  phone: string
  email: string
  address: string
  createdTime?: string
  updatedTime?: string
}

export interface BorrowRecord {
  id?: number
  readerId: number
  readerName?: string
  bookId: number
  bookTitle?: string
  bookAuthor?: string
  bookIsbn?: string
  borrowDate: string
  dueDate: string
  returnDate?: string
  status: number
  statusText?: string
  createdTime?: string
}

export interface BorrowRequest {
  readerId: number
  bookId: number
  borrowDays?: number
}
