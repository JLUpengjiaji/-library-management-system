package com.library.controller;

import com.library.common.PageResult;
import com.library.common.Result;
import com.library.entity.Reader;
import com.library.service.ReaderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/readers")
public class ReaderController {

    @Autowired
    private ReaderService readerService;

    @GetMapping
    public Result<PageResult<Reader>> getReaderPage(
            @RequestParam(defaultValue = "1") Long current,
            @RequestParam(defaultValue = "10") Long size,
            @RequestParam(required = false) String keyword) {
        PageResult<Reader> pageResult = readerService.getReaderPage(current, size, keyword);
        return Result.success(pageResult);
    }

    @GetMapping("/{id}")
    public Result<Reader> getReaderById(@PathVariable Long id) {
        Reader reader = readerService.getReaderById(id);
        if (reader == null) {
            return Result.error("读者不存在");
        }
        return Result.success(reader);
    }

    @GetMapping("/all")
    public Result<List<Reader>> getAllReaders() {
        List<Reader> readers = readerService.getAllReaders();
        return Result.success(readers);
    }

    @PostMapping
    public Result<Reader> addReader(@RequestBody Reader reader) {
        return readerService.addReader(reader);
    }

    @PutMapping("/{id}")
    public Result<Reader> updateReader(@PathVariable Long id, @RequestBody Reader reader) {
        reader.setId(id);
        return readerService.updateReader(reader);
    }

    @DeleteMapping("/{id}")
    public Result<String> deleteReader(@PathVariable Long id) {
        return readerService.deleteReader(id);
    }
}
