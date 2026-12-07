import { Module } from "@nestjs/common";
import { HealthController } from "./health.controller";
import { ConcertSearchController } from "./concert-search/concert-search.controller";
import { ConcertSearchService } from "./concert-search/concert-search.service";

@Module({
  controllers: [HealthController, ConcertSearchController],
  providers: [ConcertSearchService],
})
export class AppModule {}
