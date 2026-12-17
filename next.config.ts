import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sem o cabeçalho "X-Powered-By": as respostas da API seguem o contrato original.
  poweredByHeader: false,
  // A API original aceitava barra no fim do caminho (/api/v1/ e /api/v1/imoveis/)
  // e respondia 200; mantemos esse comportamento em vez do redirecionamento 308.
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
