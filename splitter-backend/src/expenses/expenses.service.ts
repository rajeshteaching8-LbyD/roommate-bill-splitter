import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './expense.entity';
import { CreateExpenseDto } from './create-expense.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly expensesRepository: Repository<Expense>,
    private readonly usersService: UsersService,
  ) {}

  create(dto: CreateExpenseDto): Promise<Expense> {
    const expense = this.expensesRepository.create(dto);
    return this.expensesRepository.save(expense);
  }

  findAll(): Promise<Expense[]> {
    return this.expensesRepository.find({ relations: ['paidBy'] });
  }

  async getSettlements() {
    const [expenses, users] = await Promise.all([
      this.expensesRepository.find(),
      this.usersService.findAll(),
    ]);

    const totalExpense = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const perPersonShare = users.length > 0 ? totalExpense / users.length : 0;

    // Build a map of how much each user actually paid
    const paidMap: Record<string, number> = {};
    for (const expense of expenses) {
      paidMap[expense.paidById] = (paidMap[expense.paidById] ?? 0) + Number(expense.amount);
    }

    const settlements = users.map((user) => {
      const paid = paidMap[user.id] ?? 0;
      const balance = paid - perPersonShare;
      return {
        userId: user.id,
        name: user.name,
        paid: Math.round(paid * 100) / 100,
        share: Math.round(perPersonShare * 100) / 100,
        // positive  → group owes this person money
        // negative  → this person owes the group money
        balance: Math.round(balance * 100) / 100,
      };
    });

    return {
      totalExpense: Math.round(totalExpense * 100) / 100,
      perPersonShare: Math.round(perPersonShare * 100) / 100,
      settlements,
    };
  }
}
