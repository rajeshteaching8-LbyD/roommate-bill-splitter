import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './create-user.dto';
import { User } from './user.entity';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Add a new roommate' })
  @ApiResponse({ status: 201, description: 'Roommate created', type: User })
  create(@Body() dto: CreateUserDto): Promise<User> {
    return this.usersService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all roommates' })
  @ApiResponse({ status: 200, description: 'List of all roommates', type: [User] })
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }
}
