import type {NextConfig} from 'next';
// Keep lint as its dedicated command, matching the previous Next.js 16 build behavior.
// Type checking remains enabled during production builds.
const nextConfig:NextConfig={
 distDir:process.env.NEXT_BUILD_DIR||'.next',
 serverExternalPackages:['@prisma/client'],
 poweredByHeader:false,
 eslint:{ignoreDuringBuilds:true},
 images:{
  // Public display-sized copies only (see lib/public-image-source.ts).
  // Widths/quality are allow-listed; originals remain stored unchanged and
  // staff previews keep using them directly.
  deviceSizes:[640,828,1080,1440,1920],
  imageSizes:[192,256,384],
  qualities:[75],
  localPatterns:[{pathname:'/api/media'},{pathname:'/images/**'},{pathname:'/brand/**'}],
  // Keep in step with derivativeEligible() in lib/public-image-source.ts:
  // managed media plus known social/partner image hosts only.
  remotePatterns:[
   {protocol:'https',hostname:'**.fbcdn.net',pathname:'/**'},
   {protocol:'https',hostname:'**.cdninstagram.com',pathname:'/**'},
   {protocol:'https',hostname:'**.supabase.co',pathname:'/**'},
   {protocol:'https',hostname:'**.gov.sg',pathname:'/**'},
   {protocol:'https',hostname:'**.edu.sg',pathname:'/**'},
   {protocol:'https',hostname:'static.wixstatic.com',pathname:'/**'},
   {protocol:'https',hostname:'cdn.prod.website-files.com',pathname:'/**'},
   {protocol:'https',hostname:'dronesoccersg.org',pathname:'/**'},
   {protocol:'https',hostname:'lookaside.fbsbx.com',pathname:'/**'},
  ],
 },
};
export default nextConfig;
