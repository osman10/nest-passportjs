import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    findByEmail(email: string) {
        return this.prisma.user.findUnique({ where: { email } });
    }

    findById(id: string) {
        return this.prisma.user.findUnique({
            where: { id },
            select: { id: true, email: true, name: true, role: true, createdAt: true },
        });
    }

    async create(data: { email: string; password: string; name?: string }) {
        const exists = await this.findByEmail(data.email);
        if (exists) throw new ConflictException('Email already registered');

        const salt = bcrypt.genSaltSync(10);
        const hashed = await bcrypt.hash(data.password, salt);

        return this.prisma.user.create({
            data: { ...data, password: hashed },
            select: { id: true, email: true, name: true, role: true },
        });
    }

}
