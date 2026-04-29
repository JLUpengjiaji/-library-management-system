package com.library.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.library.common.PageResult;
import com.library.common.Result;
import com.library.entity.BorrowRecord;
import com.library.entity.Reader;
import com.library.mapper.BorrowRecordMapper;
import com.library.mapper.ReaderMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReaderService {

    @Autowired
    private ReaderMapper readerMapper;

    @Autowired
    private BorrowRecordMapper borrowRecordMapper;

    public PageResult<Reader> getReaderPage(Long current, Long size, String keyword) {
        Page<Reader> page = new Page<>(current, size);
        LambdaQueryWrapper<Reader> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.like(Reader::getName, keyword)
                    .or().like(Reader::getPhone, keyword)
                    .or().like(Reader::getEmail, keyword);
        }
        
        wrapper.orderByDesc(Reader::getCreatedTime);
        Page<Reader> resultPage = readerMapper.selectPage(page, wrapper);
        
        return new PageResult<>(
                resultPage.getRecords(),
                resultPage.getTotal(),
                resultPage.getCurrent(),
                resultPage.getSize()
        );
    }

    public Reader getReaderById(Long id) {
        return readerMapper.selectById(id);
    }

    @Transactional
    public Result<Reader> addReader(Reader reader) {
        if (reader.getPhone() != null && !reader.getPhone().trim().isEmpty()) {
            Reader existing = readerMapper.selectOne(
                    new LambdaQueryWrapper<Reader>().eq(Reader::getPhone, reader.getPhone())
            );
            if (existing != null) {
                return Result.error("手机号已存在");
            }
        }
        
        readerMapper.insert(reader);
        return Result.success(reader);
    }

    @Transactional
    public Result<Reader> updateReader(Reader reader) {
        Reader existingReader = readerMapper.selectById(reader.getId());
        if (existingReader == null) {
            return Result.error("读者不存在");
        }
        
        if (reader.getPhone() != null && !reader.getPhone().trim().isEmpty()) {
            Reader samePhone = readerMapper.selectOne(
                    new LambdaQueryWrapper<Reader>()
                            .eq(Reader::getPhone, reader.getPhone())
                            .ne(Reader::getId, reader.getId())
            );
            if (samePhone != null) {
                return Result.error("手机号已被其他读者使用");
            }
        }
        
        readerMapper.updateById(reader);
        return Result.success(reader);
    }

    @Transactional
    public Result<String> deleteReader(Long id) {
        Reader reader = readerMapper.selectById(id);
        if (reader == null) {
            return Result.error("读者不存在");
        }
        
        Long unreturnedCount = borrowRecordMapper.selectCount(
                new LambdaQueryWrapper<BorrowRecord>()
                        .eq(BorrowRecord::getReaderId, id)
                        .eq(BorrowRecord::getStatus, 0)
        );
        
        if (unreturnedCount > 0) {
            return Result.error("该读者存在" + unreturnedCount + "本未归还的图书，无法删除");
        }
        
        readerMapper.deleteById(id);
        return Result.success("删除成功");
    }

    public List<Reader> getAllReaders() {
        return readerMapper.selectList(
                new LambdaQueryWrapper<Reader>().orderByDesc(Reader::getCreatedTime)
        );
    }
}
