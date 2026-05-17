import Conversation from '../Models/conversationModels.js';
import User from '../Models/userModel.js';


export const getUserBySearch = async (req, res) => {
    try {
        const searchQuery = req.query.search  || '';
        const currentUserId = req.user._id;
        const users = await User.find({
            $and: [
                { 
                    $or: [
                        { username: { $regex: ".*" + searchQuery+ ".*", $options: 'i' } },
                        { fullname: {  $regex: ".*" + searchQuery+ ".*", $options: 'i' } }
                    ]
                },
                { _id: { $ne: currentUserId } },
                { isVerified: true }
            ]
        }).select('-password -otp -otpExpiry')
        ;

        res.status(200).json(users);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

export const getcurrentChatUser = async (req, res) => {
    try {
        const currentUserId = req.user._id;
       const currentChatUser = await Conversation.find({
        participants: currentUserId
       }).sort({ updatedAt: -1 });
        if (!currentChatUser || currentChatUser.length === 0) {
            return res.status(200).send([]);
        }
        const participantIds = currentChatUser.reduce((ids, conversation) => {
            const otherParticipantId = conversation.participants.filter(id => id !== currentUserId);
            return [...ids, ...otherParticipantId];
        }, []);
        const otherparticipants = participantIds.filter(id => id.toString() !== currentUserId.toString());

        const user = await User.find({ _id: { $in: otherparticipants }, isVerified: true }).select('-password -otp -otpExpiry').select("-email");
        const users = otherparticipants.map(id=> user.find(user => user._id.toString() === id.toString()));
        res.status(200).json(users);
    }
        catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }