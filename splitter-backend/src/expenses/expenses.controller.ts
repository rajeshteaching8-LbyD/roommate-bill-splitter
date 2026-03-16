import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ExpensesService } from './expenses.service';
import { CreateExpenseDto } from './create-expense.dto';
import { Expense } from './expense.entity';

@ApiTags('expenses & settlements')
@Controller()
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Post('expenses')
  @ApiOperation({ summary: 'Add a new expense' })
  @ApiResponse({ status: 201, description: 'Expense recorded', type: Expense })
  create(@Body() dto: CreateExpenseDto): Promise<Expense> {
    return this.expensesService.create(dto);
  }

  @Get('expenses')
  @ApiOperation({ summary: 'Get all expenses with payer details' })
  @ApiResponse({ status: 200, description: 'List of all expenses', type: [Expense] })
  findAll(): Promise<Expense[]> {
    return this.expensesService.findAll();
  }

  @Get('settlements')
  @ApiOperation({ summary: 'Get settlement summary per person' })
  @ApiResponse({
    status: 200,
    description:
      'Returns totalExpense, perPersonShare, and an array of { userId, name, paid, share, balance }. ' +
      'Positive balance = group owes them. Negative balance = they owe the group.',
  })
  getSettlements() {
    return this.expensesService.getSettlements();
  }
}
