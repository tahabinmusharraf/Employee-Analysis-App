import { Body, Controller, Post } from '@nestjs/common';
import { ScoresService } from './scores.service';
import { createScoresDto } from './dto';

@Controller('scores')
export class ScoresController {
    constructor(private scoreService: ScoresService){}

    @Post('see')
    score(@Body() dto: createScoresDto){
        return this.scoreService.calculateScore(dto);
    }
}
