import mongoose from 'mongoose';

const supportMessageSchema = new mongoose.Schema(
	{
		senderType: {
			type: String,
			enum: ['user', 'admin'],
			required: true,
		},
		senderId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		message: {
			type: String,
			required: true,
			trim: true,
			maxlength: 4000,
		},
		createdAt: {
			type: Date,
			default: Date.now,
		},
	},
	{ _id: true }
);

const supportConversationSchema = new mongoose.Schema(
	{
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			unique: true,
			index: true,
		},
		messages: {
			type: [supportMessageSchema],
			default: [],
		},
		adminUnread: {
			type: Boolean,
			default: false,
		},
		userUnread: {
			type: Boolean,
			default: false,
		},
		lastMessageAt: {
			type: Date,
			default: null,
			index: true,
		},
	},
	{ timestamps: true }
);

export default mongoose.model('SupportConversation', supportConversationSchema);
