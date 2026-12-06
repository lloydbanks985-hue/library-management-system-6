import { BadRequestException, ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service'; // adapt
import { BookingsService } from './bookings.service';

describe('BookingsService.create', () => {
  let service: BookingsService;
  const prisma = {
    booking: { findFirst: jest.fn(), create: jest.fn(), findMany: jest.fn() },
  };

  const dto = {
    spaceId: 1,
    startTime: new Date('2026-03-01T10:00:00Z'),
    endTime: new Date('2026-03-01T11:00:00Z'),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const mod = await Test.createTestingModule({
      providers: [BookingsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = mod.get(BookingsService);
  });

  it('creates a booking when there is no overlap', async () => {
    prisma.booking.findFirst.mockResolvedValue(null);
    prisma.booking.create.mockResolvedValue({ id: 1 });
    await expect(service.create(7, dto)).resolves.toEqual({ id: 1 });
    expect(prisma.booking.create).toHaveBeenCalledWith({
      data: { userId: 7, ...dto },
    });
  });

  it('throws ConflictException on overlap and does not create', async () => {
    prisma.booking.findFirst.mockResolvedValue({ id: 99 });
    await expect(service.create(7, dto)).rejects.toThrow(ConflictException);
    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it('queries overlap using start < newEnd and end > newStart', async () => {
    prisma.booking.findFirst.mockResolvedValue(null);
    prisma.booking.create.mockResolvedValue({});
    await service.create(7, dto);
    expect(prisma.booking.findFirst).toHaveBeenCalledWith({
      where: expect.objectContaining({
        spaceId: 1,
        startTime: { lt: dto.endTime },
        endTime: { gt: dto.startTime },
      }),
    });
  });

  it('rejects endTime <= startTime', async () => {
    await expect(
      service.create(7, { ...dto, endTime: dto.startTime }),
    ).rejects.toThrow(BadRequestException);
    expect(prisma.booking.findFirst).not.toHaveBeenCalled();
  });
});
