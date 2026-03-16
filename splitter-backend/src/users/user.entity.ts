import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Expense } from '../expenses/expense.entity';

@Entity()
export class User {
  @ApiProperty({ example: 'a1b2c3d4-...' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Rahul' })
  @Column()
  name: string;

  @OneToMany(() => Expense, (expense) => expense.paidBy)
  expenses: Expense[];
}
