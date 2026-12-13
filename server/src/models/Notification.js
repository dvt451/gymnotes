import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
	{
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			index: true,
		},
		message: {
			type: String,
			required: true,
			trim: true,
			maxlength: 500,
		},
		type: {
			type: String,
			enum: ['info', 'success', 'error', 'update', 'weight', 'goal'],
			default: 'info',
		},
		readAt: {
			type: Date,
			default: null,
		},
	},
	{ timestamps: true }
);

notificationSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);
