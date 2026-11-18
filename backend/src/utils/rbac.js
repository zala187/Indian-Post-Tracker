// Server-Side Role-Based Access Control (RBAC) & Authentication Middleware
// Provides secure, fail-closed reviewer verification for compliance metadata workflows.
import crypto from 'crypto';

export const COMPLIANCE_ROLES = {
  COMPLIANCE_OFFICER: 'COMPLIANCE_OFFICER',
  ADMIN: 'ADMIN',
};

/**
 * Verify authorization token against configured server secrets.
 * Fails closed if no secret is configured or token is invalid.
 */
export function verifyComplianceAuth(request) {
  const authHeader = request.headers.authorization || request.headers['x-compliance-token'];
  const configuredKey = process.env.COMPLIANCE_API_KEY || process.env.ADMIN_API_KEY;

  // Fail closed if server has no compliance secret configured
  if (!configuredKey || configuredKey.trim() === '') {
    return {
      verified: false,
      error: 'SERVER_AUTH_NOT_CONFIGURED',
      message: 'Server-side compliance authentication is not configured. Failing closed.',
    };
  }

  // Extract token from Bearer header or direct token
  let token = null;
  if (authHeader) {
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else {
      token = authHeader.trim();
    }
  }

  if (!token) {
    return {
      verified: false,
      error: 'UNAUTHORIZED_ACCESS',
      message: 'Missing required compliance authorization credentials.',
    };
  }

  // Constant-time comparison to prevent timing attacks
  const tokenBuf = Buffer.from(token, 'utf8');
  const keyBuf = Buffer.from(configuredKey, 'utf8');

  if (tokenBuf.length !== keyBuf.length || !crypto.timingSafeEqual(tokenBuf, keyBuf)) {
    return {
      verified: false,
      error: 'INVALID_CREDENTIALS',
      message: 'Invalid compliance authorization credentials.',
    };
  }

  // Derive authorized reviewer context from verified server credentials
  const reviewerId = process.env.COMPLIANCE_OFFICER_ID || 'compliance-officer-verified';
  const reviewerName = process.env.COMPLIANCE_OFFICER_NAME || 'Statutory Compliance Officer';

  return {
    verified: true,
    user: {
      id: reviewerId,
      name: reviewerName,
      role: COMPLIANCE_ROLES.COMPLIANCE_OFFICER,
      verified: true,
      verifiedAt: new Date().toISOString(),
    },
  };
}

/**
 * Fastify preHandler hook enforcing COMPLIANCE_OFFICER role.
 * Fails closed if request is unauthorized.
 */
export async function requireComplianceRole(request, reply) {
  const authResult = verifyComplianceAuth(request);

  if (!authResult.verified) {
    const statusCode = authResult.error === 'UNAUTHORIZED_ACCESS' ? 401 : 403;
    return reply.code(statusCode).send({
      success: false,
      error: {
        code: authResult.error,
        message: authResult.message,
        statusCode,
      },
    });
  }

  // Attach verified user context to request
  request.user = authResult.user;
}
