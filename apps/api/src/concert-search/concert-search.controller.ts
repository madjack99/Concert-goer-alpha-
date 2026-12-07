import { Body, Controller, Post } from "@nestjs/common";
import { ConcertSearchService } from "./concert-search.service";
import type { ConcertSearchResponse } from "./concert-search.types";

@Controller("concert-search")
export class ConcertSearchController {
  constructor(private readonly concertSearchService: ConcertSearchService) {}

  @Post()
  search(@Body() body: unknown): ConcertSearchResponse {
    return this.concertSearchService.search(body);
  }
}
