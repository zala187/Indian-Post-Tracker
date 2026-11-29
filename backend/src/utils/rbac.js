// Server-Side Role-Based Access Control (RBAC) & Authentication Middleware
// Provides secure, fail-closed, timing-safe authorization for compliance & administrative workflows.
import crypto from 'crypto';

export const COMPLIANCE_ROLES = {
  COMPLIANCE_OFFICER: 'COMPLIANCE_OFFICER',
  ADMIN: 'ADMIN',
};

/**
 * Timing-safe secret comparison to prevent timing side-channel attacks.
 * Performs a constant-time comparison against configured secrets.
 */
function timingSafeSecretMatch(token, configuredSecret) {
  if (!configuredSecret || typeof configuredSecret !== 'string' || configuredSecret.trim() === '') {
    return false;
  }
  const tokenBuf = Buffer.from(token, 'utf8');
  const secretBuf = Buffer.from(configuredSecret.trim(), 'utf8');
  if (tokenBuf.length !== secretBuf.length) {
    crypto.timingSafeEqual(tokenBuf, tokenBuf); // Constant-time dummy comparison to neutralize timing variance
    return false;
  }
  return crypto.timingSafeEqual(tokenBuf, secretBuf);
}

/**
 * Verify authorization token against configured server secrets.
 * Maps configured keys to their intended server-side role (never trusts client-supplied role).
 * Fails closed if no secret is configured or token is invalid.
 */
export function verifyComplianceAuth(request) {
  const authHeader = request.headers.authorization || request.headers['x-compliance-token'];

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

  const complianceKey = process.env.COMPLIANCE_API_KEY && process.env.COMPLIANCE_API_KEY.trim() !== ''
    ? process.env.COMPLIANCE_API_KEY.trim()
    : null;
  const adminKey = process.env.ADMIN_API_KEY && process.env.ADMIN_API_KEY.trim() !== ''
    ? process.env.ADMIN_API_KEY.trim()
    : null;

  // Fail closed if server has no authentication secret configured
  if (!complianceKey && !adminKey) {
    return {
      verified: false,
      error: 'SERVER_AUTH_NOT_CONFIGURED',
      message: 'Server-side compliance authentication is not configured. Failing closed.',
    };
  }

  // Derive verified server role strictly based on matched secret
  // Never inspect or trust client-provided role headers or payloads
  let matchedUser = null;

  if (complianceKey && timingSafeSecretMatch(token, complianceKey)) {
    matchedUser = {
      id: process.env.COMPLIANCE_OFFICER_ID || 'compliance-officer-verified',
      name: process.env.COMPLIANCE_OFFICER_NAME || 'Statutory Compliance Officer',
      role: COMPLIANCE_ROLES.COMPLIANCE_OFFICER,
      verified: true,
      verifiedAt: new Date().toISOString(),
    };
  } else if (adminKey && timingSafeSecretMatch(token, adminKey)) {
    matchedUser = {
      id: process.env.ADMIN_USER_ID || 'system-admin-verified',
      name: process.env.ADMIN_USER_NAME || 'System Administrator',
      role: COMPLIANCE_ROLES.ADMIN,
      verified: true,
      verifiedAt: new Date().toISOString(),
    };
  }

  if (!matchedUser) {
    return {
      verified: false,
      error: 'INVALID_CREDENTIALS',
      message: 'Invalid compliance authorization credentials.',
    };
  }

  return {
    verified: true,
    user: matchedUser,
  };
}

/**
 * Generic Fastify preHandler hook generator enforcing specific role(s).
 * Fails closed if request is unauthenticated or role is insufficient.
 */
export function requireRole(allowedRoles = [COMPLIANCE_ROLES.COMPLIANCE_OFFICER, COMPLIANCE_ROLES.ADMIN]) {
  return async function (request, reply) {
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

    if (!allowedRoles.includes(authResult.user.role)) {
      return reply.code(403).send({
        success: false,
        error: {
          code: 'FORBIDDEN_INSUFFICIENT_ROLE',
          message: `Role "${authResult.user.role}" is not authorized for this resource. Requires: [${allowedRoles.join(', ')}]`,
          statusCode: 403,
        },
      });
    }

    // Attach verified server-derived context
    request.user = authResult.user;
  };
}

/**
 * Fastify preHandler hook strictly enforcing COMPLIANCE_OFFICER role.
 * Used for statutory metadata approval and compliance workflows.
 */
export const requireComplianceRole = requireRole([COMPLIANCE_ROLES.COMPLIANCE_OFFICER]);

/**
 * Fastify preHandler hook strictly enforcing ADMIN role.
 * Used for administrative and infrastructure operations.
 */
export const requireAdminRole = requireRole([COMPLIANCE_ROLES.ADMIN]);

/**
 * Fastify preHandler hook allowing either COMPLIANCE_OFFICER or ADMIN role.
 * Used for operational actions like sync log retries.
 */
export const requirePrivilegedRole = requireRole([COMPLIANCE_ROLES.COMPLIANCE_OFFICER, COMPLIANCE_ROLES.ADMIN]);
