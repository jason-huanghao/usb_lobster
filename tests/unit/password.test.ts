import { PasswordService } from '../src/utils/password';

describe('PasswordService', () => {
  describe('hashPassword', () => {
    it('should hash a password correctly', async () => {
      const password = 'TestPassword123!';
      const hashed = await PasswordService.hashPassword(password);
      
      expect(hashed).toBeDefined();
      expect(typeof hashed).toBe('string');
      expect(hashed).not.toBe(password);
      expect(hashed.length).toBeGreaterThan(0);
    });

    it('should generate different hashes for the same password', async () => {
      const password = 'TestPassword123!';
      const hash1 = await PasswordService.hashPassword(password);
      const hash2 = await PasswordService.hashPassword(password);
      
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('comparePassword', () => {
    it('should correctly verify a valid password', async () => {
      const password = 'TestPassword123!';
      const hashed = await PasswordService.hashPassword(password);
      
      const isValid = await PasswordService.comparePassword(password, hashed);
      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const password = 'TestPassword123!';
      const hashed = await PasswordService.hashPassword(password);
      const wrongPassword = 'WrongPassword123!';
      
      const isValid = await PasswordService.comparePassword(wrongPassword, hashed);
      expect(isValid).toBe(false);
    });

    it('should be case sensitive', async () => {
      const password = 'TestPassword123!';
      const hashed = await PasswordService.hashPassword(password);
      const wrongCasePassword = 'testpassword123!';
      
      const isValid = await PasswordService.comparePassword(wrongCasePassword, hashed);
      expect(isValid).toBe(false);
    });
  });

  describe('validatePassword', () => {
    it('should accept strong passwords', () => {
      const strongPassword = 'StrongPassword123!';
      const validation = PasswordService.validatePassword(strongPassword);
      
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should reject short passwords', () => {
      const shortPassword = 'Short1!';
      const validation = PasswordService.validatePassword(shortPassword);
      
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Password must be at least 8 characters long');
    });

    it('should reject passwords without uppercase', () => {
      const password = 'password123!';
      const validation = PasswordService.validatePassword(password);
      
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Password must contain at least one uppercase letter');
    });

    it('should reject passwords without lowercase', () => {
      const password = 'PASSWORD123!';
      const validation = PasswordService.validatePassword(password);
      
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Password must contain at least one lowercase letter');
    });

    it('should reject passwords without numbers', () => {
      const password = 'Password!';
      const validation = PasswordService.validatePassword(password);
      
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Password must contain at least one number');
    });

    it('should reject passwords without special characters', () => {
      const password = 'Password123';
      const validation = PasswordService.validatePassword(password);
      
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Password must contain at least one special character');
    });

    it('should return all validation errors for invalid password', () => {
      const invalidPassword = '123';
      const validation = PasswordService.validatePassword(invalidPassword);
      
      expect(validation.isValid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(1);
    });
  });
});