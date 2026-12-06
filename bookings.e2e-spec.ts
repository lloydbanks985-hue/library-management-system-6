import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { BookingsModule } from '../src/bookings/bookings.module';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard'; // adapt
import { RolesGuard } from '../src/auth/roles.guard';       // adapt
import { PrismaService } from '../src/prisma/prisma.service'; // adapt

// In-memory stand-in for Prisma so the e2e runs without a database.
// To run against a real test DB instead, remove overrideProvider(PrismaService).
function fakePrisma() {
  const rows: any[] = [];
  return {
    booking: {
      findFirst: async ({ where }: any) =>
        rows.find(
          (b) =>
            b.spaceId === where.spaceId &&
            b.status === where.status &&
            b.startTime < where.startTime.lt &&
            b.endTime > where.endTime.gt,
        ) ?? null,
      create: async ({ data }: any) => {
        const row = { id: rows.length + 1, status: 'CONFIRMED', ...data };
        rows.push(row);
        return row;
      },
      findMany: async () => rows,
    },
  };
}

describe('Bookings (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [BookingsModule] })
      .overrideProvider(PrismaService).useValue(fakePrisma())
      .overrideGuard(JwtAuthGuard).useValue({
        canActivate: (ctx: any) => {
          ctx.switchToHttp().getRequest().user = { id: 1, role: 'LIBRARIAN' };
          return true;
        },
      })
      .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
      .compile();

    app = mod.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    await app.init();
  });

  afterAll(() => app.close());

  const slot = (s: string, e: string) => ({
    spaceId: 1,
    startTime: `2026-03-01T${s}:00Z`,
    endTime: `2026-03-01T${e}:00Z`,
  });

  it('creates a booking (201)', () =>
    request(app.getHttpServer()).post('/bookings').send(slot('10:00', '11:00')).expect(201));

  it('rejects an overlapping booking (409)', () =>
    request(app.getHttpServer()).post('/bookings').send(slot('10:30', '11:30')).expect(409));

  it('allows back-to-back booking (201)', () =>
    request(app.getHttpServer()).post('/bookings').send(slot('11:00', '12:00')).expect(201));

  it('rejects invalid payload (400)', () =>
    request(app.getHttpServer()).post('/bookings').send({ spaceId: 'x' }).expect(400));

  it('lists bookings for librarian (200)', () =>
    request(app.getHttpServer()).get('/bookings').expect(200));
});
