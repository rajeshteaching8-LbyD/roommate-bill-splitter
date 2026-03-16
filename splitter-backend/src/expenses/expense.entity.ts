import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../users/user.entity';

@Entity()
export class Expense {
  @ApiProperty({ example: 'x1y2z3-...' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Groceries from D-Mart' })
  @Column()
  description: string;

  @ApiProperty({ example: 1500.0 })
  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @ApiProperty({ example: 'uuid-of-user-who-paid' })
  @Column()
  paidById: string;

  @ManyToOne(() => User, (user) => user.expenses, { eager: false })
  @JoinColumn({ name: 'paidById' })
  paidBy: User;
}
