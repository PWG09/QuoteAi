import type { NextConfig } from "next";

// Public values only: these reach the browser. Vercel's Supabase integration names them
// differently, so they are the fallback. Never add the service-role or secret key here.
const env = process.env;
const supabaseEnv = {
  SUPABASE_PUBLIC_URL: env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL || "",
  SUPABASE_PUBLIC_KEY: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
};

const nextConfig: NextConfig = {
  env: supabaseEnv,
  poweredByHeader:false,
  reactStrictMode:true,
  async headers(){return [{source:"/(.*)",headers:[
    {key:"X-Content-Type-Options",value:"nosniff"},
    {key:"X-Frame-Options",value:"DENY"},
    {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
    {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"}
  ]}]}
};
export default nextConfig;
