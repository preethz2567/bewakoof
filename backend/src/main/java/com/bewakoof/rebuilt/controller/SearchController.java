package com.bewakoof.rebuilt.controller;

import com.bewakoof.rebuilt.dto.SearchSuggestResponse;
import com.bewakoof.rebuilt.service.SearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
@Tag(name = "Search", description = "Search autocomplete suggestions")
public class SearchController {

    private final SearchService searchService;

    @GetMapping("/suggest")
    @Operation(
            summary = "Suggest products and categories",
            description = "Returns up to 8 combined category and product suggestions matching query q."
    )
    public SearchSuggestResponse suggest(@RequestParam(name = "q", defaultValue = "") String q) {
        return searchService.suggest(q);
    }
}
