/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    ABDM_GATEWAY_SBX: 'https://dev.abdm.gov.in',
    ABDM_GATEWAY_PROD: 'https://apis.abdm.gov.in/api/hiecm',
    NHCX_SBX: 'https://hcxsbx.abdm.gov.in',
  },
};
export default nextConfig;
