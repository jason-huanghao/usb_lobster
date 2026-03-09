import { JwtService } from '../src/utils/jwt';
import { TokenPayload } from '../src/types/auth';

describe('JwtService', () => {
  const testPayload: TokenPayload = {
    sub: 'user-id-123',
    email: 'test@example.com',
    role: 'USER' as const,
    type: 'access',
  };

  const testSecret = 'test-secret-key';

  beforeEach(() => {
    // Reset the JWT secret for each test
    (JwtService as any).jwtSecret = testSecret;
  });

  describe('generateAccessToken', () => {
    it('should generate a valid access token', () => {
      const token = JwtService.generateAccessToken(testPayload);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3); // JWT has 3 parts
    });

    it('should include the correct payload', () => {
      const token = JwtService.generateAccessToken(testPayload);
      const decoded = require('jsonwebtoken').decode(token) as any;
      
      expect(decoded.sub).toBe(testPayload.sub);
      expect(decoded.email).toBe(testPayload.email);
      expect(decoded.role).toBe(testPayload.role);
      expect(decoded.type).toBe(testPayload.type);
    });

    it('should have expiration set', () => {
      const token = JwtService.generateAccessToken(testPayload);
      const decoded = require('jsonwebtoken').decode(token) as any;
      
      expect(decoded.exp).toBeDefined();
      expect(decoded.exp).toBeGreaterThan(Math.floor(Date.now() / 1000));
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate a valid refresh token', () => {
      const token = JwtService.generateRefreshToken(testPayload);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3);
    });

    it('should have longer expiration than access token', () => {
      const accessToken = JwtService.generateAccessToken(testPayload);
      const refreshToken = JwtService.generateRefreshToken(testPayload);
      
      const accessDecoded = require('jsonwebtoken').decode(accessToken) as any;
      const refreshDecoded = require('jsonwebtoken').decode(refreshToken) as any;
      
      expect(refreshDecoded.exp).toBeGreaterThan(accessDecoded.exp);
    });
  });

  describe('verifyAccessToken', () => {
    it('should correctly validate a valid access token', () => {
      const token = JwtService.generateAccessToken(testPayload);
      const verified = JwtService.verifyAccessToken(token);
      
      expect(verified.sub).toBe(testPayload.sub);
      expect(verified.email).toBe(testPayload.email);
      expect(verified.role).toBe(testPayload.role);
    });

    it('should throw error for invalid token', () => {
      expect(() => {
        JwtService.verifyAccessToken('invalid-token');
      }).toThrow('Invalid access token');
    });

    it('should throw error for expired token', () => {
      // Create a token that's already expired
      const expiredPayload = {
        ...testPayload,
        iat: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
        exp: Math.floor(Date.now() / 1000) - 1800, // 30 minutes ago
      };
      
      const token = require('jsonwebtoken').sign(expiredPayload, testSecret);
      
      expect(() => {
        JwtService.verifyAccessToken(token);
      }).toThrow('Invalid access token');
    });
  });

  describe('verifyRefreshToken', () => {
    it('should correctly validate a valid refresh token', () => {
      const token = JwtService.generateRefreshToken(testPayload);
      const verified = JwtService.verifyRefreshToken(token);
      
      expect(verified.sub).toBe(testPayload.sub);
      expect(verified.email).toBe(testPayload.email);
      expect(verified.type).toBe('refresh');
    });

    it('should throw error for invalid refresh token', () => {
      expect(() => {
        JwtService.verifyRefreshToken('invalid-token');
      }).toThrow('Invalid refresh token');
    });
  });

  describe('isTokenExpired', () => {
    it('should return false for valid token', () => {
      const token = JwtService.generateAccessToken(testPayload);
      const isExpired = JwtService.isTokenExpired(token);
      
      expect(isExpired).toBe(false);
    });

    it('should return true for invalid token', () => {
      const isExpired = JwtService.isTokenExpired('invalid-token');
      
      expect(isExpired).toBe(true);
    });

    it('should return true for expired token', () => {
      const expiredPayload = {
        ...testPayload,
        exp: Math.floor(Date.now() / 1000) - 1800, // 30 minutes ago
      };
      
      const token = require('jsonwebtoken').sign(expiredPayload, testSecret);
      const isExpired = JwtService.isTokenExpired(token);
      
      expect(isExpired).toBe(true);
    });
  });

  describe('getTokenType', () => {
    it('should return correct token type for access token', () => {
      const token = JwtService.generateAccessToken(testPayload);
      const type = JwtService.getTokenType(token);
      
      expect(type).toBe('access');
    });

    it('should return correct token type for refresh token', () => {
      const token = JwtService.generateRefreshToken(testPayload);
      const type = JwtService.getTokenType(token);
      
      expect(type).toBe('refresh');
    });

    it('should return null for invalid token', () => {
      const type = JwtService.getTokenType('invalid-token');
      
      expect(type).toBe(null);
    });
  });
});