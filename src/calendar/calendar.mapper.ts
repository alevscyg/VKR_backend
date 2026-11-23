import { Calendar, EventType, EventParticipant, User } from 'src/generated/prisma/client';

type EventWithRelations = Calendar & {
  type: EventType | null;
  createdBy: Pick<User, 'email'> | null;
  participants: (EventParticipant & { user: Pick<User, 'email'> })[];
};

export function mapEvent(e: EventWithRelations) {
  return {
    id: e.id,
    title: e.title,
    description: e.description,
    date: e.startAt.toISOString(),
    endAt: e.endAt?.toISOString() ?? null,
    type: e.type ? { value: e.type.value, color: e.type.color } : null,
    participants: e.participants.map((p) => p.user.email),
    createdBy: e.createdBy?.email ?? null,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  };
}