import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart_school_connect',
  jwtSecret: process.env.JWT_SECRET || '2c9480489e026bbd2087e12cc350e0ff14954cabcf588aac62c50d6fcccfdbb156383f73e3a2283b7cce44f9d20c7e9c',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  teacherSignupCode: process.env.TEACHER_SIGNUP_CODE || '',
  ai: {
    gemini: {
      key: process.env.GEMINI_API_KEY || '',
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
    },
    nemotron: {
      key: process.env.NVIDIA_API_KEY || '',
      model: process.env.NVIDIA_MODEL || 'nvidia/llama-3.1-nemotron-70b-instruct',
    },
  },
};
