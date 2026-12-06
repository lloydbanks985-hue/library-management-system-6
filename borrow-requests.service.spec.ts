import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service'; // adapt
import { BorrowRequestsService } from './borrow-requests.service';

describe('BorrowRequestsService.updateStatus', () => {
  let service: BorrowRequestsService;
  const prisma = {
    borrowRequest: { findUnique: jest.fn(), update: jest.fn(), create: jest.fn(), findMany: jest.fn() },
    readingListItem: { findFirst: jest.fn() },
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    jest.useFakeTimers().setSystemTime(new Date('2026-01-13T00:00:00Z'));
    const mod = await Test.createTestingModule({
      providers: [BorrowRequestsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = mod.get(BorrowRequestsService);
  });

  afterEach(() => jest.useRealTimers());

  it('throws NotFound for unknown request', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue(null);
    await expect(service.updateStatus(1, BorrowStatus.APPROVED)).rejects.toThrow(NotFoundException);
  });

  it('sets a due date on approval', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({ id: 1, dueDate: null });
    await service.updateStatus(1, BorrowStatus.APPROVED);
    const { data } = prisma.borrowRequest.update.mock.calls[0][0];
    expect(data.dueDate).toEqual(new Date('2026-01-27T00:00:00Z'));
  });

  it('computes a fine for a late return', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      dueDate: new Date('2026-01-10T00:00:00Z'),
    });
    await service.updateStatus(1, BorrowStatus.RETURNED);
    const { data } = prisma.borrowRequest.update.mock.calls[0][0];
    expect(data.fineAmount).toBe(15); // 3 days * 5
  });

  it('charges no fine for an on-time return', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      dueDate: new Date('2026-01-20T00:00:00Z'),
    });
    await service.updateStatus(1, BorrowStatus.RETURNED);
    expect(prisma.borrowRequest.update.mock.calls[0][0].data.fineAmount).toBe(0);
  });

  it('refuses to return a never-approved request', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({ id: 1, dueDate: null });
    await expect(service.updateStatus(1, BorrowStatus.RETURNED)).rejects.toThrow(BadRequestException);
  });

  it('rejects borrow create when book is not in reading list', async () => {
    prisma.readingListItem.findFirst.mockResolvedValue(null);
    await expect(service.create(1, 5)).rejects.toThrow(BadRequestException);
  });
});
