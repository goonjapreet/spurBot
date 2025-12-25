import { z } from 'zod';

const MAX_MESSAGE_LENGTH = Number(process.env.MAX_MESSAGE_LENGTH ?? 1200);

export const schema = z.object({
    message: z
        .string()
        .min(1, 'Message is required')
        .max(MAX_MESSAGE_LENGTH, `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`),
    sessionId: z.string().uuid().optional(),
});