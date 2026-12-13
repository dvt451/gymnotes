import express from 'express';
import SupportConversation from '../models/SupportConversation.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const MAX_MESSAGE_LENGTH = 4000;

router.use(authMiddleware);

router.get('/', async (req, res) => {
	try {
		const conversation = await SupportConversation.findOne({ userId: req.userId });

		if (!conversation) {
			return res.json({ conversation: null });
		}

		if (conversation.userUnread) {
			conversation.userUnread = false;
			await conversation.save();
		}

		res.json({ conversation });
	} catch (error) {
		res.status(500).json({ message: error.message });
	}
});

router.post('/messages', async (req, res) => {
	try {
		const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

		if (!message) {
			return res.status(400).json({ message: 'Message cannot be empty' });
		}

		if (message.length > MAX_MESSAGE_LENGTH) {
			return res.status(400).json({
				message: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`,
			});
		}

		const now = new Date();
		const conversation = await SupportConversation.findOneAndUpdate(
			{ userId: req.userId },
			{
				$push: {
					messages: {
						senderType: 'user',
						senderId: req.userId,
						message,
						createdAt: now,
					},
				},
				$set: {
					adminUnread: true,
					userUnread: false,
					lastMessageAt: now,
				},
			},
			{ new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
		);

		res.status(201).json({ conversation });
	} catch (error) {
		res.status(500).json({ message: error.message });
	}
});

export default router;
