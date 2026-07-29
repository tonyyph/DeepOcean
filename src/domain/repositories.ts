import type {
  AIContext,
  CollectionEntry,
  DiveSession,
  DiverProfile,
  Language,
  MoodRecord,
  NotificationMessage,
  NotificationSchedule
} from "@/domain/entities";

/**
 * Repository interfaces — domain owns the contracts; data layer implements.
 * Keeps screens/hooks ignorant of MMKV / REST / GraphQL details.
 */

export interface ISessionRepository {
  list(): Promise<DiveSession[]>;
  save(session: DiveSession): Promise<void>;
  byId(id: string): Promise<DiveSession | null>;
  clearAll(): Promise<void>;
}

export interface ICollectionRepository {
  all(): Promise<CollectionEntry[]>;
  recordSighting(entryId: string): Promise<CollectionEntry>;
}

export interface IDiverRepository {
  get(): Promise<DiverProfile>;
  update(patch: Partial<DiverProfile>): Promise<DiverProfile>;
}

export type AIRequestOptions = {
  /** Bypass auto-cache cooldown and force a provider attempt. */
  forceRefresh?: boolean;
};

export interface IAICompanionGateway {
  dailyRecommendation(
    context: AIContext,
    options?: AIRequestOptions,
  ): Promise<string>;
  motivation(context: AIContext, options?: AIRequestOptions): Promise<string>;
  sessionSummary(session: DiveSession, language?: Language): Promise<string>;
}

export interface INotificationRepository {
  getSchedule(): Promise<NotificationSchedule | null>;
  saveSchedule(schedule: NotificationSchedule): Promise<void>;
  clearSchedule(): Promise<void>;
  listMessages(): Promise<NotificationMessage[]>;
  saveMessage(message: NotificationMessage): Promise<void>;
  markMessageRead(id: string): Promise<void>;
  markAllMessagesRead(): Promise<void>;
}

export interface IMoodRepository {
  get(): Promise<MoodRecord>;
  set(record: MoodRecord): Promise<MoodRecord>;
  clear(): Promise<void>;
}
