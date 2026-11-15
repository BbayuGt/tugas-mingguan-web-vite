export const MESSAGE_STATES = [
  'Waiting for approval',
  'Approved',
  'Rejected',
] as const;

export type MessageState = (typeof MESSAGE_STATES)[number];

/**
 * Representasi pesan botol ("The Shore") yang dikelola oleh backend.
 */
export class Message {
  id: number;
  source: string;
  message: string;
  state: MessageState;
  isAnonymous: boolean;
  createdAt: string;
}
