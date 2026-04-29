package com.library.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.library.common.PageResult;
import com.library.common.Result;
import com.library.entity.Book;
import com.library.entity.BorrowRecord;
import com.library.mapper.BookMapper;
import com.library.mapper.BorrowRecordMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookService {

    @Autowired
    private BookMapper bookMapper;

    @Autowired
    private BorrowRecordMapper borrowRecordMapper;

    public PageResult<Book> getBookPage(Long current, Long size, String keyword) {
        Page<Book> page = new Page<>(current, size);
        LambdaQueryWrapper<Book> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.like(Book::getTitle, keyword)
                    .or().like(Book::getAuthor, keyword)
                    .or().like(Book::getIsbn, keyword);
        }
        
        wrapper.orderByDesc(Book::getCreatedTime);
        Page<Book> resultPage = bookMapper.selectPage(page, wrapper);
        
        return new PageResult<>(
                resultPage.getRecords(),
                resultPage.getTotal(),
                resultPage.getCurrent(),
                resultPage.getSize()
        );
    }

    public Book getBookById(Long id) {
        return bookMapper.selectById(id);
    }

    @Transactional
    public Result<Book> addBook(Book book) {
        if (book.getStock() == null) {
            book.setStock(0);
        }
        if (book.getAvailable() == null) {
            book.setAvailable(book.getStock());
        }
        
        if (book.getIsbn() != null && !book.getIsbn().trim().isEmpty()) {
            Book existing = bookMapper.selectOne(
                    new LambdaQueryWrapper<Book>().eq(Book::getIsbn, book.getIsbn())
            );
            if (existing != null) {
                return Result.error("ISBN已存在");
            }
        }
        
        bookMapper.insert(book);
        return Result.success(book);
    }

    @Transactional
    public Result<Book> updateBook(Book book) {
        Book existingBook = bookMapper.selectById(book.getId());
        if (existingBook == null) {
            return Result.error("图书不存在");
        }
        
        if (book.getIsbn() != null && !book.getIsbn().trim().isEmpty()) {
            Book sameIsbn = bookMapper.selectOne(
                    new LambdaQueryWrapper<Book>()
                            .eq(Book::getIsbn, book.getIsbn())
                            .ne(Book::getId, book.getId())
            );
            if (sameIsbn != null) {
                return Result.error("ISBN已被其他图书使用");
            }
        }
        
        if (book.getStock() != null) {
            int borrowCount = existingBook.getStock() - existingBook.getAvailable();
            if (book.getStock() < borrowCount) {
                return Result.error("库存不能小于已借出数量(" + borrowCount + ")");
            }
            book.setAvailable(book.getStock() - borrowCount);
        }
        
        bookMapper.updateById(book);
        return Result.success(book);
    }

    @Transactional
    public Result<String> deleteBook(Long id) {
        Book book = bookMapper.selectById(id);
        if (book == null) {
            return Result.error("图书不存在");
        }
        
        Long unreturnedCount = borrowRecordMapper.selectCount(
                new LambdaQueryWrapper<BorrowRecord>()
                        .eq(BorrowRecord::getBookId, id)
                        .eq(BorrowRecord::getStatus, 0)
        );
        
        if (unreturnedCount > 0) {
            return Result.error("该图书存在" + unreturnedCount + "本未归还记录，无法删除");
        }
        
        bookMapper.deleteById(id);
        return Result.success("删除成功");
    }

    public List<Book> getAllAvailableBooks() {
        return bookMapper.selectList(
                new LambdaQueryWrapper<Book>()
                        .gt(Book::getAvailable, 0)
                        .orderByDesc(Book::getCreatedTime)
        );
    }
}
