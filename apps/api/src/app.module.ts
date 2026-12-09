import { Module } from "@nestjs/common";
import { HealthController } from "./health.controller";
import { ConcertSearchController } from "./concert-search/concert-search.controller";
import { ConcertSearchService } from "./concert-search/concert-search.service";
import { DatabaseModule } from "./database/database.module";
import { AuthModule } from "./auth/auth.module";

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [HealthController, ConcertSearchController],
  providers: [ConcertSearchService],
})
export class AppModule {}
