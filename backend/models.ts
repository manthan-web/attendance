// User -> role -> teacher/student 
// Class -> TeacherId, StudentIds, ClassName
// Attendance -> StudentId, Status, ClassId 


import mongoose from "mongoose"

// Connect to MongoDB with error handling
await mongoose.connect(process.env.MONGO_URL!)
    .then(() => {
        console.log("✅ Connected to MongoDB successfully!")
    })
    .catch((err) => {
        console.error("❌ MongoDB connection error:", err.message)
        console.error("💡 If you're seeing DNS/SRV errors, try:")
        console.error("   1. Check your internet connection")
        console.error("   2. Disable VPN if using one")
        console.error("   3. Use standard connection string instead of mongodb+srv://")
        console.error("   4. Whitelist your IP in MongoDB Atlas")
    })


const UserSchema = new mongoose.Schema({
    name: String,
    email: {
        type: String,
        unique: true
    },
    role: {
        type: String,
        enum: ["student", "teacher"],
        required: true
    },
    password: {
        type: String,
        require: true,
        minLength: 8,
        maxLength: 30
    }
})





const ClassSchema = new mongoose.Schema({
    className: String,
    teacherId: {
        type: mongoose.Schema.ObjectId,
        ref: "Users"
    },
    studentIds: [
        {
            type: mongoose.Schema.ObjectId,
            ref: "Users"
        }
    ]
})


const AttendanceSchema = new mongoose.Schema({

    studentId: {
        type: mongoose.Schema.ObjectId,
        ref: "Users",
    },

    classId: {
        type: mongoose.Schema.ObjectId,
        ref: "Class",
    },
    status: {
        type: String,
        enum: ['present', 'absent']
    }
})

export const UserModel = mongoose.model("Users", UserSchema)
export const ClassModel = mongoose.model("Class", ClassSchema)
export const AttendanceModel = mongoose.model("Attendance", AttendanceSchema) 
