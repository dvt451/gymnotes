import express from 'express';
import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', async (req, res) => {
	try {
		const notifications = await Notification.find({ userId: req.userId })
			.sort({ createdAt: -1 })
			.lean();

		res.json({
			success: true,
			notifications: notifications.map((notification) => ({
				id: notification._id,
				message: notification.message,
				type: notification.type,
				createdAt: notification.createdAt,
				read: Boolean(notification.readAt),
				server: true,
			})),
		});
	} catch (error) {
		console.error('Failed to load notifications:', error);
		res.status(500).json({ success: false, message: 'Failed to load notifications' });
	}
});

router.patch('/read-all', async (req, res) => {
	try {
		await Notification.updateMany(
			{ userId: req.userId, readAt: null },
			{ $set: { readAt: new Date() } }
		);
		res.json({ success: true });
	} catch (error) {
		console.error('Failed to mark all notifications as read:', error);
		res.status(500).json({ success: false, message: 'Failed to update notifications' });
	}
});

router.patch('/:notificationId/read', async (req, res) => {
	if (!mongoose.isValidObjectId(req.params.notificationId)) {
		return res.status(400).json({ success: false, message: 'Invalid notification ID' });
	}

	try {
		const result = await Notification.updateOne(
			{ _id: req.params.notificationId, userId: req.userId },
			{ $set: { readAt: new Date() } }
		);

		if (!result.matchedCount) {
			return res.status(404).json({ success: false, message: 'Notification not found' });
		}

		res.json({ success: true });
	} catch (error) {
		console.error('Failed to mark notification as read:', error);
		res.status(500).json({ success: false, message: 'Failed to update notification' });
	}
});

router.delete('/:notificationId', async (req, res) => {
	if (!mongoose.isValidObjectId(req.params.notificationId)) {
		return res.status(400).json({ success: false, message: 'Invalid notification ID' });
	}

	try {
		const result = await Notification.deleteOne({
			_id: req.params.notificationId,
			userId: req.userId,
		});

		if (!result.deletedCount) {
			return res.status(404).json({ success: false, message: 'Notification not found' });
		}

		res.json({ success: true });
	} catch (error) {
		console.error('Failed to delete notification:', error);
		res.status(500).json({ success: false, message: 'Failed to delete notification' });
	}
});

router.delete('/', async (req, res) => {
	try {
		await Notification.deleteMany({ userId: req.userId });
		res.json({ success: true });
	} catch (error) {
		console.error('Failed to clear notifications:', error);
		res.status(500).json({ success: false, message: 'Failed to clear notifications' });
	}
});

export default router;
