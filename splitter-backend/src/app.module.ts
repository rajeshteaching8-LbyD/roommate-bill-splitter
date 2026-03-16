import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { ExpensesModule } from './expenses/expenses.module';
import { User } from './users/user.entity';
import { Expense } from './expenses/expense.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5434,
      username: 'postgres',
      password: 'password123',
      database: 'splitter_db',
      entities: [User, Expense],
      synchronize: true,
    }),
    UsersModule,
    ExpensesModule,
  ],
})
export class AppModule {}
