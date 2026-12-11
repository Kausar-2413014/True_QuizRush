import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';
import { ResetWebsiteDto, ToggleBanDto } from './dto/admin.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  getOverview() {
    return this.adminService.getOverview();
  }

  @Get('users')
  listUsers(@Query('search') search?: string) {
    return this.adminService.listUsers(search);
  }

  @Get('users/:username')
  inspectUser(@Param('username') username: string) {
    return this.adminService.inspectUser(username);
  }

  @Patch('users/:username/ban')
  toggleBan(
    @Param('username') username: string,
    @Body() dto: ToggleBanDto,
    @Req() req: { user: { username: string } },
  ) {
    return this.adminService.toggleUserBan(username, dto, req.user.username);
  }

  @Delete('users/:username')
  deleteUser(@Param('username') username: string) {
    return this.adminService.deleteUser(username);
  }

  @Get('quizzes')
  listQuizzes(
    @Query('search') search?: string,
    @Query('mode') mode?: string,
  ) {
    return this.adminService.listQuizzes(search, mode);
  }

  @Delete('quizzes/:id')
  deleteQuiz(@Param('id') id: string) {
    return this.adminService.deleteQuiz(id);
  }

  @Get('classes')
  listClasses() {
    return this.adminService.listClasses();
  }

  @Delete('classes/:id')
  deleteClass(@Param('id') id: string) {
    return this.adminService.deleteClass(id);
  }

  @Post('reset-website')
  resetWebsite(@Body() dto: ResetWebsiteDto) {
    return this.adminService.resetWebsite(dto);
  }
}
