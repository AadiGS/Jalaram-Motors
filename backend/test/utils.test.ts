import {
  generateSlug,
  isValidEmail,
  isValidPhone,
  maskEmail,
  maskPhone,
  getPaginationParams,
} from '../src/common/utils';

describe('Utils', () => {
  describe('generateSlug', () => {
    it('should generate slug from text', () => {
      expect(generateSlug('Hello World')).toBe('hello-world');
      expect(generateSlug('Cars & Accessories')).toBe('cars-accessories');
      expect(generateSlug('  Multiple   Spaces  ')).toBe('multiple-spaces');
    });
  });

  describe('isValidEmail', () => {
    it('should validate email addresses', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name+tag@example.co.uk')).toBe(true);
      expect(isValidEmail('invalid-email')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
    });
  });

  describe('isValidPhone', () => {
    it('should validate phone numbers', () => {
      expect(isValidPhone('+1234567890')).toBe(true);
      expect(isValidPhone('1234567890')).toBe(true);
      expect(isValidPhone('+1 (234) 567-8900')).toBe(true);
      expect(isValidPhone('123')).toBe(false);
    });
  });

  describe('maskEmail', () => {
    it('should mask email addresses', () => {
      expect(maskEmail('test@example.com')).toBe('t**t@example.com');
      expect(maskEmail('admin@example.com')).toBe('a***n@example.com');
    });
  });

  describe('maskPhone', () => {
    it('should mask phone numbers', () => {
      expect(maskPhone('1234567890')).toBe('12****90');
      expect(maskPhone('+1234567890')).toBe('+1******90');
    });
  });

  describe('getPaginationParams', () => {
    it('should return correct pagination params', () => {
      const params1 = getPaginationParams(1, 10);
      expect(params1).toEqual({ page: 1, limit: 10, offset: 0 });

      const params2 = getPaginationParams(2, 20);
      expect(params2).toEqual({ page: 2, limit: 20, offset: 20 });

      const params3 = getPaginationParams('3', '15');
      expect(params3).toEqual({ page: 3, limit: 15, offset: 30 });
    });

    it('should handle invalid inputs', () => {
      const params = getPaginationParams(-1, 200);
      expect(params.page).toBe(1); // Min page is 1
      expect(params.limit).toBe(100); // Max limit is 100
    });
  });
});

