package com.library.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.library.common.PageResult;
import com.library.common.Result;
import com.library.dto.BorrowRequest;
import com.library.entity.Book;
import com.library.entity.BorrowRecord;
import com.library.entity.Reader;
import com.library.mapper.BookMapper;
import com.library.mapper.BorrowRecordMapper;
import com.library.mapper.ReaderMapper;
import com.library.vo.BorrowRecordVO;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class BorrowRecordService {

    @Autowired
    private BorrowRecordMapper borrowRecordMapper;

    @Autowired
    private BookMapper bookMapper;

    @Autowired
    private ReaderMapper readerMapper;

    @Transactional
    public Result<String> borrowBook(BorrowRequest request) {
        Reader reader = readerMapper.selectById(request.getReaderId());
        if (reader == null) {
            return Result.error("读者不存在");
        }

        Book book = bookMapper.selectById(request.getBookId());
        if (book == null) {
            return Result.error("图书不存在");
        }

        if (book.getAvailable() <= 0) {
            return Result.error("图书库存不足，可借数量为0");
        }

        Long unreturnedCount = borrowRecordMapper.selectCount(
                new LambdaQueryWrapper<BorrowRecord>()
                        .eq(BorrowRecord::getReaderId, request.getReaderId())
                        .eq(BorrowRecord::getBookId, request.getBookId())
                        .eq(BorrowRecord::getStatus, 0)
        );

        if (unreturnedCount > 0) {
            return Result.error("该读者已借阅此书且未归还");
        }

        BorrowRecord record = new BorrowRecord();
        record.setReaderId(request.getReaderId());
        record.setBookId(request.getBookId());
        record.setBorrowDate(LocalDate.now());
        record.setDueDate(LocalDate.now().plusDays(request.getBorrowDays() != null ? request.getBorrowDays() : 30));
        record.setStatus(0);

        borrowRecordMapper.insert(record);

        book.setAvailable(book.getAvailable() - 1);
        bookMapper.updateById(book);

        return Result.success("借阅成功");
    }

    @Transactional
    public Result<String> returnBook(Long recordId) {
        BorrowRecord record = borrowRecordMapper.selectById(recordId);
        if (record == null) {
            return Result.error("借阅记录不存在");
        }

        if (record.getStatus() == 1) {
            return Result.error("该图书已归还，请勿重复操作");
        }

        record.setStatus(1);
        record.setReturnDate(LocalDate.now());
        borrowRecordMapper.updateById(record);

        Book book = bookMapper.selectById(record.getBookId());
        if (book != null) {
            book.setAvailable(book.getAvailable() + 1);
            bookMapper.updateById(book);
        }

        return Result.success("归还成功");
    }

    public PageResult<BorrowRecordVO> getRecordPage(Long current, Long size, String keyword, Integer status) {
        Page<BorrowRecord> page = new Page<>(current, size);
        LambdaQueryWrapper<BorrowRecord> wrapper = new LambdaQueryWrapper<>();

        if (status != null) {
            wrapper.eq(BorrowRecord::getStatus, status);
        }

        wrapper.orderByDesc(BorrowRecord::getCreatedTime);
        Page<BorrowRecord> resultPage = borrowRecordMapper.selectPage(page, wrapper);

        List<BorrowRecordVO> voList = new ArrayList<>();
        for (BorrowRecord record : resultPage.getRecords()) {
            BorrowRecordVO vo = convertToVO(record);
            if (vo != null) {
                voList.add(vo);
            }
        }

        return new PageResult<>(
                voList,
                resultPage.getTotal(),
                resultPage.getCurrent(),
                resultPage.getSize()
        );
    }

    private BorrowRecordVO convertToVO(BorrowRecord record) {
        BorrowRecordVO vo = new BorrowRecordVO();
        BeanUtils.copyProperties(record, vo);

        Reader reader = readerMapper.selectById(record.getReaderId());
        if (reader != null) {
            vo.setReaderName(reader.getName());
        }

        Book book = bookMapper.selectById(record.getBookId());
        if (book != null) {
            vo.setBookTitle(book.getTitle());
            vo.setBookAuthor(book.getAuthor());
            vo.setBookIsbn(book.getIsbn());
        }

        vo.setStatusText(record.getStatus() == 0 ? "借阅中" : "已归还");

        return vo;
    }

    public List<BorrowRecordVO> getUnreturnedByReader(Long readerId) {
        List<BorrowRecord> records = borrowRecordMapper.selectList(
                new LambdaQueryWrapper<BorrowRecord>()
                        .eq(BorrowRecord::getReaderId, readerId)
                        .eq(BorrowRecord::getStatus, 0)
                        .orderByDesc(BorrowRecord::getCreatedTime)
        );

        List<BorrowRecordVO> voList = new ArrayList<>();
        for (BorrowRecord record : records) {
            BorrowRecordVO vo = convertToVO(record);
            if (vo != null) {
                voList.add(vo);
            }
        }
        return voList;
    }
}
