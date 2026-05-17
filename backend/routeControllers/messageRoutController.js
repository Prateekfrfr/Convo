import Message from "../Models/messageSchema.js";
import Conversation from "../Models/conversationModels.js";
import { getReceiverSocketId, io } from "../socket/socket.js";

export const sendMessage = async (req, res) => {
    try {
        const { message } = req.body;
        const { id: receiverId } = req.params;

        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        if (!message || !message.trim()) {
            return res.status(400).json({
                message: "Message cannot be empty"
            });
        }

        const senderId = req.user._id;

        let chats = await Conversation.findOne({
            participants: { $all: [senderId, receiverId] }
        });

        if (!chats) {
            chats = await Conversation.create({
                participants: [senderId, receiverId]
            });
        }

        const newMessage = new Message({
            conversationId: chats._id,
            senderId,
            receiverId,
            message
        });

        chats.messages.push(newMessage._id);

        await Promise.all([
            newMessage.save(),
            chats.save()
        ]);

        // REALTIME SOCKET MESSAGE - Emit to both sender and receiver

        const receiverSocketId = getReceiverSocketId(receiverId);
        const senderSocketId = getReceiverSocketId(senderId);

        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage);
        }
        
        if (senderSocketId) {
            io.to(senderSocketId).emit("newMessage", newMessage);
        }

        res.status(200).json(newMessage);

    } catch (error) {
        console.log("Error sending message:", error);

        res.status(500).json({
            message: "Error sending message"
        });
    }
};

export const getMessages = async (req, res) => {
    try {
        const { id: receiverId } = req.params;

        const senderId = req.user._id;

        const chats = await Conversation.findOne({
            participants: { $all: [senderId, receiverId] }
        }).populate("messages");

        if (!chats) {
            return res.status(200).json([]);
        }

        res.status(200).json(chats.messages);

    } catch (error) {
        console.log("Error fetching messages:", error);

        res.status(500).json({
            message: "Error fetching messages"
        });
    }
};