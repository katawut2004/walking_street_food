import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

// 1. แยก Config ออกมาเป็นตัวแปร เพื่อให้ไฟล์อื่นเรียกใช้ได้ (เช่น api/stalls)
export const authOptions = {
  providers: [
    // Login ด้วย Google
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    // Login ด้วย Username/Password (สำหรับ User & Admin)
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        await dbConnect();

        // ค้นหา User
        const user = await User.findOne({ username: credentials.username });

        // เช็คว่ามี User ไหม และรหัสผ่านตรงกับ '123' หรือไม่
        if (!user || user.password !== credentials.password) {
          throw new Error("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
        }

        return user;
      }
    })
  ],
  callbacks: {
    // เก็บ Role และ ID เข้า Token
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user._id;
      }
      return token;
    },
    // ส่ง Role และ ID ไปที่หน้าเว็บ (Session)
    async session({ session, token }) {
      if (session?.user) {
        session.user.role = token.role;
        session.user.id = token.id;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login', // บังคับให้ใช้หน้า Login ที่เราสร้างเอง
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };