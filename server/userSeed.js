
import 'dotenv/config'
import User from './models/User.js'
import bcrypt from 'bcrypt'
import connectToDatabase from './db/db.js'
import mongoose from 'mongoose'

const seedAdmin = async () => {
  try {
    await connectToDatabase()

    const hashedPassword = await bcrypt.hash("admin", 10)

    const user = await User.findOneAndUpdate(
      { email: "admin@gmail.com" },
      {
        $set: {
          name: "Administrator",
          password: hashedPassword,
          role: "admin"
        }
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    )

    console.log(`Admin account ready: ${user.email}`)

  } catch (error) {
    console.error("Failed to seed admin:", error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

seedAdmin()