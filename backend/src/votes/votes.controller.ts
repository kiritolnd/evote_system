import { Controller, Get, Post, Body, Param, Delete, Query, UseGuards, BadRequestException } from '@nestjs/common';
import { VotesService } from './votes.service';
import { CreateVoteDto } from './dto/create-vote.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('votes')
export class VotesController {
  constructor(private readonly votesService: VotesService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('VOTER')
  async create(@Body() createVoteDto: CreateVoteDto) {
    try {
      return await this.votesService.create(createVoteDto);
    } catch (err: any) {
      // Normalizar errores para que no retornen 500
      throw new BadRequestException(err.message || 'Error al crear voto');
    }
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  findAll(@Query('electionId') electionId?: string) {
    return this.votesService.findAll(electionId ? +electionId : undefined);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.votesService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.votesService.remove(+id);
  }
}