import mongoose from 'mongoose';

const dbconnect = async() => {
    try {
        
        await mongoose.connect(process.env.MONGODB_CONNECT);
        console.log('DB connected successfully');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
    }       
}

export default dbconnect;