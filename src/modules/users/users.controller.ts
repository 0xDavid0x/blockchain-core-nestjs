import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';

import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserQueryOptions } from './users.service';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all users with filtering options' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  @ApiQuery({ name: 'role', required: false, description: 'User role' })
  @ApiQuery({ name: 'status', required: false, description: 'User status' })
  @ApiQuery({ name: 'isEmailVerified', required: false, description: 'Email verification status' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of results per page' })
  @ApiQuery({ name: 'offset', required: false, description: 'Number of results to skip' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['createdAt', 'lastLoginAt', 'username', 'email'] })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  async findAll(@Query() query: UserQueryOptions) {
    return this.usersService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get user statistics' })
  @ApiResponse({ status: 200, description: 'User statistics retrieved successfully' })
  async getUserStats() {
    return this.usersService.getUserStats();
  }

  @Get('recent')
  @ApiOperation({ summary: 'Get recent users' })
  @ApiResponse({ status: 200, description: 'Recent users retrieved successfully' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of results' })
  async getRecentUsers(@Query('limit') limit?: number) {
    return this.usersService.getRecentUsers(limit);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search users' })
  @ApiResponse({ status: 200, description: 'Search results retrieved successfully' })
  @ApiQuery({ name: 'q', required: true, description: 'Search query' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of results' })
  async searchUsers(
    @Query('q') query: string,
    @Query('limit') limit?: number,
  ) {
    return this.usersService.searchUsers(query, limit);
  }

  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  async getProfile(@Request() req) {
    return this.usersService.findOne(req.user.id);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  @ApiBody({ description: 'Profile update data' })
  async updateProfile(@Request() req, @Body() updateData: any) {
    return this.usersService.updateProfile(req.user.id, updateData);
  }

  @Put('profile/password')
  @ApiOperation({ summary: 'Update current user password' })
  @ApiResponse({ status: 200, description: 'Password updated successfully' })
  @ApiBody({ description: 'Password update data' })
  async updatePassword(@Request() req, @Body() passwordData: { oldPassword: string; newPassword: string }) {
    return this.usersService.updatePassword(req.user.id, passwordData.oldPassword, passwordData.newPassword);
  }

  @Put('profile/verify-email')
  @ApiOperation({ summary: 'Verify current user email' })
  @ApiResponse({ status: 200, description: 'Email verified successfully' })
  async verifyEmail(@Request() req) {
    return this.usersService.verifyEmail(req.user.id);
  }

  @Put('profile/enable-2fa')
  @ApiOperation({ summary: 'Enable 2FA for current user' })
  @ApiResponse({ status: 200, description: '2FA enabled successfully' })
  @ApiBody({ description: '2FA secret' })
  async enable2FA(@Request() req, @Body() data: { secret: string }) {
    return this.usersService.enable2FA(req.user.id, data.secret);
  }

  @Put('profile/disable-2fa')
  @ApiOperation({ summary: 'Disable 2FA for current user' })
  @ApiResponse({ status: 200, description: '2FA disabled successfully' })
  async disable2FA(@Request() req) {
    return this.usersService.disable2FA(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({ status: 200, description: 'User retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiParam({ name: 'id', description: 'User ID' })
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update user by ID' })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiBody({ description: 'User update data' })
  async updateUser(@Param('id') id: string, @Body() updateData: any) {
    return this.usersService.updateProfile(id, updateData);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update user status' })
  @ApiResponse({ status: 200, description: 'User status updated successfully' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiBody({ description: 'Status update data' })
  async updateStatus(@Param('id') id: string, @Body() data: { status: string }) {
    return this.usersService.updateStatus(id, data.status);
  }

  @Put(':id/role')
  @ApiOperation({ summary: 'Update user role' })
  @ApiResponse({ status: 200, description: 'User role updated successfully' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiBody({ description: 'Role update data' })
  async updateRole(@Param('id') id: string, @Body() data: { role: string }) {
    return this.usersService.updateRole(id, data.role);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete user' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiParam({ name: 'id', description: 'User ID' })
  async deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser(id);
  }
}
