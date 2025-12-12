import { connect, Channel, ConsumeMessage, Connection } from 'amqplib';
import { log } from './logger';

const url = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
const exchange = 'cargoshare.events';
let channelPromise: Promise<Channel> | null = null;

async function getChannel(): Promise<Channel> {
  if (!channelPromise) {
    channelPromise = (async () => {
      const conn = await connect(url);
      const ch: Channel = await (conn as any).createChannel();
      await ch.assertExchange(exchange, 'fanout', { durable: false });
      return ch;
    })().catch((err: unknown) => {
      log('error', 'rabbit connection failed', { err });
      channelPromise = null;
      throw err;
    });
  }
  return channelPromise;
}

export async function publishEvent(event: { type: string; payload: any }): Promise<void> {
  const ch = await getChannel();
  ch.publish(exchange, '', Buffer.from(JSON.stringify(event)));
}

export async function subscribeEvents(queue: string, handler: (event: any) => Promise<void> | void): Promise<void> {
  const ch = await getChannel();
  await ch.assertQueue(queue, { durable: false });
  await ch.bindQueue(queue, exchange, '');
  await ch.consume(queue, async (msg: ConsumeMessage | null) => {
    if (!msg) return;
    try {
      const parsed = JSON.parse(msg.content.toString());
      await handler(parsed);
      ch.ack(msg);
    } catch (err) {
      log('error', 'rabbit handler failed', { err });
      ch.nack(msg, false, false);
    }
  });
}

