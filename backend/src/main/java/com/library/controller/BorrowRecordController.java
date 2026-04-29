package com.library.controller;

import com.library.common.PageResult;
import com.library.common.Result;
import com.library.dto.BorrowRequest;
import com.library.service.BorrowRecordService;
import com.library.vo.BorrowRecordVO;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/records")
public class BorrowRecordController {

    @Autowired
    private BorrowRecordService borrowRecordService;

    @GetMapping
    public Result<PageResult<BorrowRecordVO>> getRecordPage(
            @RequestParam(defaultValue = "1") Long current,
            @RequestParam(defaultValue = "10") Long size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status) {
        PageResult<BorrowRecordVO> pageResult = borrowRecordService.getRecordPage(current, size, keyword, status);
        return Result.success(pageResult);
    }

    @GetMapping("/reader/{readerId}/unreturned")
    public Result<List<BorrowRecordVO>> getUnreturnedByReader(@PathVariable Long readerId) {
        List<BorrowRecordVO> records = borrowRecordService.getUnreturnedByReader(readerId);
        return Result.success(records);
    }

    @PostMapping("/borrow")
    public Result<String> borrowBook(@Valid @RequestBody BorrowRequest request) {
        return borrowRecordService.borrowBook(request);
    }

    @PostMapping("/return/{recordId}")
    public Result<String> returnBook(@PathVariable Long recordId) {
        return borrowRecordService.returnBook(recordId);
    }
}
