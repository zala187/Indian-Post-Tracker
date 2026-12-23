// Server-Side Role-Based Access Control (RBAC) & Authentication Middleware
// Provides secure, fail-closed reviewer verification for compliance metadata workflows.
import crypto from 'crypto';

export const COMPLIANCE_ROLES = {
  COMPLIANCE_OFFICER: 'COMPLIANCE_OFFICER',
  ADMIN: 'ADMIN',
};

const consumedReviewTokenIds = new Map();

export function clearReviewTokenReplayCache() {
  consumedReviewTokenIds.clear();
}

/**
 * Inspect compliance authentication configuration without ever exposing secrets.
 */
export function getComplianceConfigStatus() {
  const complianceKey = process.env.COMPLIANCE_API_KEY;
  const adminKey = process.env.ADMIN_API_KEY;
  const hasComplianceApiKey = typeof complianceKey === 'string' && complianceKey.trim() !== '';
  const hasAdminFallbackKey = typeof adminKey === 'string' && adminKey.trim() !== '';
  const hasOfficerId = typeof process.env.COMPLIANCE_OFFICER_ID === 'string' && process.env.COMPLIANCE_OFFICER_ID.trim() !== '';
  const hasOfficerName = typeof process.env.COMPLIANCE_OFFICER_NAME === 'string' && process.env.COMPLIANCE_OFFICER_NAME.trim() !== '';
  const configured = (hasComplianceApiKey || hasAdminFallbackKey) && hasOfficerId && hasOfficerName;

  return {
    configured,
    hasComplianceApiKey,
    hasAdminFallbackKey,
    hasOfficerId,
    hasOfficerName,
    failClosed: !configured,
  };
}

/**
 * Verify a signed, expiring, single-use review token (`rv1.<base64urlPayload>.<hmacHex>`).
 * Prevents replay and expired token usage.
 */
function verifySignedReviewToken(token, signingKey) {
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'rv1' || !parts[1] || !parts[2]) {
    return { verified: false, error: 'INVALID_REVIEW_TOKEN', message: 'Malformed signed review token.' };
  }

  const expectedSigHex = crypto
    .createHmac('sha256', signingKey)
    .update(`${parts[0]}.${parts[1]}`)
    .digest('hex');

  const actualBuf = Buffer.from(parts[2], 'utf8');
  const expectedBuf = Buffer.from(expectedSigHex, 'utf8');
  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    return { verified: false, error: 'INVALID_CREDENTIALS', message: 'Invalid review token signature.' };
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    return { verified: false, error: 'INVALID_REVIEW_TOKEN', message: 'Unparseable review token payload.' };
  }

  if (!payload || typeof payload.jti !== 'string' || !payload.jti.trim() || !payload.exp) {
    return { verified: false, error: 'INVALID_REVIEW_TOKEN', message: 'Review token requires jti and exp claims.' };
  }

  const expMs = typeof payload.exp === 'number' ? payload.exp * 1000 : Date.parse(payload.exp);
  if (!Number.isFinite(expMs) || Date.now() > expMs) {
    return { verified: false, error: 'REVIEW_TOKEN_EXPIRED', message: 'Review token has expired.' };
  }

  const reviewerId = process.env.COMPLIANCE_OFFICER_ID;
  const reviewerName = process.env.COMPLIANCE_OFFICER_NAME;

  if (!reviewerId || !reviewerName || payload.sub !== reviewerId) {
    return {
      verified: false,
      error: 'REVIEWER_ID_MISMATCH',
      message: 'Signed review token does not match the configured Compliance Officer identity.',
    };
  }

  // Only consume a token after its reviewer identity has been validated.
  const nowMs = Date.now();
  for (const [jti, storedExp] of consumedReviewTokenIds.entries()) {
    if (storedExp <= nowMs) consumedReviewTokenIds.delete(jti);
  }

  if (consumedReviewTokenIds.has(payload.jti)) {
    return { verified: false, error: 'REVIEW_TOKEN_REPLAYED', message: 'Review token has already been used.' };
  }
  consumedReviewTokenIds.set(payload.jti, expMs);

  return {
    verified: true,
    user: {
      id: reviewerId,
      name: reviewerName,
      role: COMPLIANCE_ROLES.COMPLIANCE_OFFICER,
      verified: true,
      tokenId: payload.jti,
      verifiedAt: new Date().toISOString(),
    },
  };
}

/**
 * Verify authorization token against configured server secrets.
 * Fails closed if no secret is configured or token is invalid.
 */
export function verifyComplianceAuth(request) {
  const authHeader = request.headers.authorization || request.headers['x-compliance-token'];
  const reviewTokenHeader = request.headers['x-review-token'];
  const configuredKey = process.env.COMPLIANCE_API_KEY || process.env.ADMIN_API_KEY;

  // Fail closed unless the secret and actual officer identity are configured.
  const officerId = process.env.COMPLIANCE_OFFICER_ID;
  const officerName = process.env.COMPLIANCE_OFFICER_NAME;

  if (!configuredKey || configuredKey.trim() === '' ||
      !officerId || officerId.trim() === '' ||
      !officerName || officerName.trim() === '') {
    return {
      verified: false,
      error: 'SERVER_AUTH_NOT_CONFIGURED',
      message: 'Compliance authentication requires COMPLIANCE_API_KEY, COMPLIANCE_OFFICER_ID and COMPLIANCE_OFFICER_NAME. Failing closed.',
    };
  }

  // Extract token from Bearer header (case-insensitive scheme) or direct token
  let token = null;
  if (typeof authHeader === 'string' && authHeader.trim() !== '') {
    const trimmed = authHeader.trim();
    if (/^Bearer\s+/i.test(trimmed)) {
      token = trimmed.replace(/^Bearer\s+/i, '').trim();
    } else {
      token = trimmed;
    }
  }

  if (!token && typeof reviewTokenHeader === 'string' && reviewTokenHeader.trim() !== '') {
    token = reviewTokenHeader.trim();
  }

  if (!token) {
    return {
      verified: false,
      error: 'UNAUTHORIZED_ACCESS',
      message: 'Missing required compliance authorization credentials.',
    };
  }

  if (token.startsWith('rv1.')) {
    return verifySignedReviewToken(token, configuredKey);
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
  const reviewerId = officerId;
  const reviewerName = officerName;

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
