import request from '../utils/request'
import type { Result, PageResult, Book, Reader, BorrowRecord, LoginResponse, BorrowRequest } from '../types'

export const authApi = {
  login: (username: string, password: string) => {
    return request.post<Result<LoginResponse>>('/auth/login', { username, password })
  }
}

export const bookApi = {
  getPage: (current: number, size: number, keyword?: string) => {
    return request.get<Result<PageResult<Book>>>('/books', {
      params: { current, size, keyword }
    })
  },
  getById: (id: number) => {
    return request.get<Result<Book>>(`/books/${id}`)
  },
  getAvailable: () => {
    return request.get<Result<Book[]>>('/books/available')
  },
  add: (book: Book) => {
    return request.post<Result<Book>>('/books', book)
  },
  update: (id: number, book: Book) => {
    return request.put<Result<Book>>(`/books/${id}`, book)
  },
  delete: (id: number) => {
    return request.delete<Result<string>>(`/books/${id}`)
  }
}

export const readerApi = {
  getPage: (current: number, size: number, keyword?: string) => {
    return request.get<Result<PageResult<Reader>>>('/readers', {
      params: { current, size, keyword }
    })
  },
  getAll: () => {
    return request.get<Result<Reader[]>>('/readers/all')
  },
  getById: (id: number) => {
    return request.get<Result<Reader>>(`/readers/${id}`)
  },
  add: (reader: Reader) => {
    return request.post<Result<Reader>>('/readers', reader)
  },
  update: (id: number, reader: Reader) => {
    return request.put<Result<Reader>>(`/readers/${id}`, reader)
  },
  delete: (id: number) => {
    return request.delete<Result<string>>(`/readers/${id}`)
  }
}

export const recordApi = {
  getPage: (current: number, size: number, keyword?: string, status?: number) => {
    return request.get<Result<PageResult<BorrowRecord>>>('/records', {
      params: { current, size, keyword, status }
    })
  },
  getUnreturnedByReader: (readerId: number) => {
    return request.get<Result<BorrowRecord[]>>(`/records/reader/${readerId}/unreturned`)
  },
  borrow: (data: BorrowRequest) => {
    return request.post<Result<string>>('/records/borrow', data)
  },
  returnBook: (recordId: number) => {
    return request.post<Result<string>>(`/records/return/${recordId}`)
  }
}
